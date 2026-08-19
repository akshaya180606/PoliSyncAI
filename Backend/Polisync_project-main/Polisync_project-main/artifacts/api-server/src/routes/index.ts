import { Router, type IRouter } from "express";
import healthRouter from "./health";
import polisyncRouter from "./polisync";

const router: IRouter = Router();

router.use(healthRouter);
router.use(polisyncRouter);

export default router;
