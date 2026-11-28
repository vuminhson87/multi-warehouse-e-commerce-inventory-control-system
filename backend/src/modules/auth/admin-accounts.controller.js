import {
    createWarehouseManagerAccount,
    deleteOrAnonymizeAdminUser,
    getAdminUserDetail,
    listAdminUsers,
    resetAdminUserPassword,
    setAdminUserActiveStatus,
    updateAdminUserAccount,
} from './admin-accounts.service.js'

export async function listUsers(req, res, next) {
    try {
        const data = await listAdminUsers(req.query)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function getUserDetail(req, res, next) {
    try {
        const data = await getAdminUserDetail(req.params.userId)
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function createWarehouseManager(req, res, next) {
    try {
        const data = await createWarehouseManagerAccount(req.body, { actor: req.user })
        return res.status(201).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function updateUser(req, res, next) {
    try {
        const data = await updateAdminUserAccount(req.params.userId, req.body, {
            actor: req.user,
        })
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function updateUserStatus(req, res, next) {
    try {
        const data = await setAdminUserActiveStatus(req.params.userId, req.body, {
            actor: req.user,
        })
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function resetUserPassword(req, res, next) {
    try {
        const data = await resetAdminUserPassword(req.params.userId, req.body, {
            actor: req.user,
        })
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}

export async function deleteUser(req, res, next) {
    try {
        const mode = req.query.mode === 'anonymize' ? 'anonymize' : 'delete'
        const data = await deleteOrAnonymizeAdminUser(req.params.userId, {
            mode,
            actor: req.user,
        })
        return res.status(200).json({ success: true, data })
    } catch (error) {
        return next(error)
    }
}
