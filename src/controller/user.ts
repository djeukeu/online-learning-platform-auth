import { Response, Request, NextFunction } from 'express';
import { validationResult } from 'express-validator';

import { BAD_REQUEST } from 'src/constants';
import { readAllUser, readUserById } from 'src/model/user';

export const getAllUserController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const users = await readAllUser();
        req.log.info({ userCount: users.length }, 'Users retrieved');
        res.status(200).json(users);
    } catch (err) {
        req.log.error({ err }, 'Failed to retrieve users');
        next(err);
    }
};

export const getUserController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
        req.log.warn(
            { requestId: req.id, errors: result.array() },
            'User request validation failed'
        );
        res.status(400).json({ errcode: BAD_REQUEST, message: result.array() });
        return;
    }

    const id = req.params['id'];
    try {
        const user = await readUserById(id as string);
        if (!user) {
            req.log.info({ userId: id }, 'User not found');
        }
        res.status(200).json({ user });
    } catch (err) {
        req.log.error({ err, userId: id }, 'Failed to retrieve user');
        next(err);
    }
};
