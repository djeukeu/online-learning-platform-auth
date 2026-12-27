import { Response, Request, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';

import config from 'src/config';
import { UNAUTHENTICATED } from 'src/constants';

const authorizeRequest = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authorization = req.headers.authorization;
    if (!authorization) {
        req.log.warn(
            { requestId: req.id },
            'Authentication rejected: missing token'
        );
        res.status(401).json({
            errcode: UNAUTHENTICATED,
            message: 'user is not authenticated',
        });
        return;
    }
    const token = authorization.replace('Bearer ', '');
    try {
        verify(token, config.secret_key as string);
        next();
    } catch (err: Error | unknown) {
        req.log.warn(
            { err, requestId: req.id },
            'Authentication rejected: invalid token'
        );
        res.status(401).json({
            errcode: UNAUTHENTICATED,
            message: (err as Error).message,
        });
    }
};

export default authorizeRequest;
