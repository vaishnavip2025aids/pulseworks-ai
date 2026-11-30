const errorMiddleware = (err, req, res, next) => {
    console.error(err);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Database validation failed";
    }

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = "Email already exists";
    }

    res.status(statusCode).json({
        success: false,
        message:
            process.env.NODE_ENV === "production" && statusCode === 500
                ? "Internal Server Error"
                : message
    });
};

module.exports = errorMiddleware;