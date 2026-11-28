import { getAdminAuditLogs } from './audit.service.js'

export async function listAuditLogs(req, res, next) {
    try {
        const data = await getAdminAuditLogs(req.query)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}
