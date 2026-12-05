// Chống xử lý lặp (double submit / callback lặp) theo khóa (userId, operation, key).

import crypto from 'node:crypto'
import { AppError, ErrorCodes } from './errors.js'

function canonicalize(value) {
    if (Array.isArray(value)) {
        return value.map(canonicalize)
    }
    if (value !== null && typeof value === 'object') {
        return Object.keys(value)
            .sort()
            .reduce((acc, key) => {
                acc[key] = canonicalize(value[key])
                return acc
            }, {})
    }
    return value
}

export function hashRequestPayload(payload) {
    const canonical = JSON.stringify(canonicalize(payload ?? {}))
    return crypto.createHash('sha256').update(canonical).digest('hex')
}

function isUniqueConstraintError(error) {
    return (
        error?.code === 'P2002' ||
        error?.meta?.code === '23505' ||
        /unique constraint|duplicate key/i.test(String(error?.message ?? ''))
    )
}

export async function claimIdempotencyKey(
    client,
    { userId, operation, key, payload, orderId = null }
) {
    const requestHash = hashRequestPayload(payload)

    const existing = await client.idempotencyRecord.findUnique({
        where: {
            userId_operation_key: { userId, operation, key },
        },
    })

    if (existing) {
        if (existing.requestHash !== requestHash) {
            throw new AppError(
                ErrorCodes.IDEMPOTENCY_CONFLICT,
                'Idempotency key đã được sử dụng với dữ liệu yêu cầu khác.'
            )
        }

        if (existing.completedAt !== null) {
            return {
                status: 'COMPLETED',
                record: existing,
                responseStatus: existing.responseStatus,
                responseBody: existing.responseBody,
            }
        }

        return { status: 'IN_PROGRESS', record: existing }
    }

    try {
        const created = await client.idempotencyRecord.create({
            data: {
                userId,
                operation,
                key,
                requestHash,
                orderId,
            },
        })

        return { status: 'STARTED', record: created }
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            const raced = await client.idempotencyRecord.findUnique({
                where: { userId_operation_key: { userId, operation, key } },
            })
            if (raced && raced.requestHash !== requestHash) {
                throw new AppError(
                    ErrorCodes.IDEMPOTENCY_CONFLICT,
                    'Idempotency key đã được sử dụng với dữ liệu yêu cầu khác.'
                )
            }
            if (raced?.completedAt !== null) {
                return {
                    status: 'COMPLETED',
                    record: raced,
                    responseStatus: raced.responseStatus,
                    responseBody: raced.responseBody,
                }
            }
            return { status: 'IN_PROGRESS', record: raced }
        }
        throw error
    }
}

export async function completeIdempotencyKey(
    client,
    { id, orderId = undefined, responseStatus = 200, responseBody }
) {
    return client.idempotencyRecord.update({
        where: { id },
        data: {
            ...(orderId !== undefined ? { orderId } : {}),
            responseStatus,
            responseBody,
            completedAt: new Date(),
        },
    })
}
