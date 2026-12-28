import { User } from '@prisma/client';
import { Response, Request, NextFunction } from 'express';
import { validationResult } from 'express-validator';

import {
    BAD_REQUEST,
    USER_EXIST,
    USER_NOT_FOUND,
    WRONG_PASSWORD,
} from 'src/constants';
import { createUser, readUserByEmail } from 'src/model/user';
import { hashGenerator, isHash, tokenGenerator } from 'src/utils';

export const loginController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
        req.log.warn(
            { requestId: req.id, errors: result.array() },
            'Login validation failed'
        );
        res.status(400).json({ errcode: BAD_REQUEST, message: result.array() });
        return;
    }

    const data = req.body;

    try {
        const user = await readUserByEmail(data.email);
        if (!user) {
            req.log.warn('Login failed: user not found');
            res.status(401).json({
                errcode: USER_NOT_FOUND,
                message: 'user not found',
            });
            return;
        }

        const isMatch = await isHash(data.password, user.hash);
        if (!isMatch) {
            req.log.warn({ userId: user.id }, 'Login failed: wrong password');
            res.status(401).json({
                errcode: WRONG_PASSWORD,
                message: 'wrong password',
            });
            return;
        }

        const token = tokenGenerator(user.id, user.role);
        req.log.info({ userId: user.id }, 'User login succeeded');
        res.status(200).json({
            user,
            token,
        });
    } catch (err) {
        req.log.error({ err }, 'Login request failed');
        next(err);
    }
};

export const registerController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
        req.log.warn(
            { requestId: req.id, errors: result.array() },
            'Registration validation failed'
        );
        res.status(400).json({ errcode: BAD_REQUEST, message: result.array() });
        return;
    }

    const data = req.body;
    try {
        const userExit = await readUserByEmail(data.email);
        if (userExit) {
            req.log.warn('Registration failed: user exists');
            res.status(401).json({
                errcode: USER_EXIST,
                message: 'user already exist',
            });
            return;
        }

        const hash = await hashGenerator(data.password);
        const newUser: Partial<User> = {
            firstname: data.firstname,
            lastname: data.lastname,
            email: data.email,
            role: data?.role?.toUpperCase(),
            hash,
        };
        const user = await createUser(newUser as User);
        const token = tokenGenerator(user.id, user.role);
        req.log.info({ userId: user.id }, 'User registration succeeded');

        res.status(200).json({
            user,
            token,
        });
    } catch (err) {
        req.log.error({ err }, 'Registration request failed');
        next(err);
    }
};
