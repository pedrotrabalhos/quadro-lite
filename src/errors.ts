/** Um campo inválido da requisição e o motivo. */
export type ErrorDetail = { path: string; message: string };

/**
 * Base dos erros que a API responde de propósito. `code` faz parte do contrato da API,
 * por isso é declarado em cada classe e nunca derivado do nome dela.
 */
export abstract class HttpError extends Error {
    abstract readonly status: 404 | 422;
    abstract readonly code: string;
    readonly details: ErrorDetail[] | undefined;

    constructor(message: string, details?: ErrorDetail[]) {
        super(message);
        this.details = details;
    }
}

/** O recurso pedido não existe. */
export class NotFoundError extends HttpError {
    readonly status = 404;
    readonly code = "not_found";
}

/** Os dados enviados não passaram na validação. */
export class ValidationError extends HttpError {
    readonly status = 422;
    readonly code = "validation_error";
}
