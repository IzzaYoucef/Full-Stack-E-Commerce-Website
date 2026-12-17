import { ZodError } from "zod";

export default (err, req, res, next) => {
    if (err instanceof ZodError) {
        return res.status(400).json({
            message: "Validation error",
            errors: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
        });
    }

    console.error(err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error",
    });
};