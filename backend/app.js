import express from 'express';
import product from './routes/productRoutes.js';
import errorMiddleware from './middleware/error.js';
import user from './routes/userRoutes.js';
import cookieParser from 'cookie-parser';
import order from './routes/orderRoutes.js';


const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/api/v1/',user)
app.use('/api/v1/',product)
app.use("/api/v1/",order)
app.use(errorMiddleware)

export default app;