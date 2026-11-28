import {
    changeOwnPassword,
    loginUser,
    registerCustomer,
    requestCustomerRegistrationOtp,
    updateOwnProfile,
    verifyCustomerRegistrationOtp,
} from './auth.service.js'

export async function register(req, res, next) {
    try {
        const data = await registerCustomer(req.body)
        return res.status(201).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function requestOtp(req, res, next) {
    try {
        const data = await requestCustomerRegistrationOtp(req.body)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function verifyOtp(req, res, next) {
    try {
        const data = await verifyCustomerRegistrationOtp(req.body)
        return res.status(201).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function login(req, res, next) {
    try {
        const data = await loginUser(req.body)
        return res.json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export function getMe(req, res) {
    return res.json({
        success: true,
        data: { user: req.user },
    })
}

export async function updateProfile(req, res, next) {
    try {
        const data = await updateOwnProfile(req.user.id, req.body)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function changePassword(req, res, next) {
    try {
        const data = await changeOwnPassword(req.user.id, req.body)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}
