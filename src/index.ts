import express, { Application, NextFunction, Request, Response } from 'express';
import { createServer } from 'node:http';
import 'dotenv/config';
import cors from 'cors';
import helmet from 'helmet';
import { usersRouter } from './routes/users.route';
import cookieParser from "cookie-parser";
import cron from "node-cron";
import {UsersRepository} from './repository/users.repository'
import {AdminRepository} from './repository/admin.repository'
import { companyRouter } from './routes/company.route';
import { adminRouter } from './routes/admin.routes';
import { settingsRouter } from './routes/settings.routes';
import { tasksRouter } from './routes/tasks.routes';
import { TaskRepository } from './repository/task.repository';
import { teamRouter } from './routes/team.routes';
import { Server } from 'socket.io';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { notificationsRouter } from './routes/notification.routes';
import { NotificationRepository } from './repository/notification.repository';
import { httpResponseUtil } from './utils/http-response.util';
import { HTTP_STATUS } from './utils/http-status';
import { AppError } from './utils/app.error';

const app: Application = express();
const httpServer = createServer(app);
const csrfTrustedOrigins = new Set(
  (
    process.env.CSRF_TRUSTED_ORIGINS ||
    process.env.CORS_ORIGINS ||
    "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);
const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function verifyTrustedOrigin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // GET, HEAD, and OPTIONS do not normally change server state.
  if (!unsafeMethods.has(req.method)) {
    return next();
  }

  const origin = req.get("origin");

  // Reject state-changing requests without an Origin header.
  if (!origin || !csrfTrustedOrigins.has(origin)) {
    return res.status(403).json({
      message: "Forbidden: invalid request origin",
    });
  }

  next();
}
const PORT = process.env.PORT || 5555;
const corsOptions = {
  origin: Array.from(csrfTrustedOrigins),
  credentials: true,
};

export const io = new Server(httpServer, {
  cors: corsOptions,
});

//// Security Middlewares
app.use(verifyTrustedOrigin);
app.use(express.json());
app.use(cookieParser());
app.use(helmet());
app.use(cors({
  origin: (origin: string | undefined, callback: (error: Error | null, allowed?: boolean) => void) => {
    // Allow tools such as curl or server-to-server requests if desired.
    if (!origin) {
      return callback(null, true);
    }

    if (csrfTrustedOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true,
}));

function getCookie(cookieHeader: string | undefined, name: string) {
  if (!cookieHeader) {
    return undefined;
  }

  const cookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return cookie?.slice(name.length + 1);
}

io.use((socket, next) => {
  const origin = socket.handshake.headers.origin;
  if (!origin || !csrfTrustedOrigins.has(origin)) {
    return next(new Error('Origin not allowed'));
  }

  const accessToken = getCookie(socket.handshake.headers.cookie, 'accessToken');

  if (!accessToken) {
    return next(new Error('Authentication required'));
  }

  try {
    const payload = jwt.verify(accessToken, process.env.JWT_SECRET!);

    if (
      typeof payload === 'string' ||
      typeof payload.id !== 'string' ||
      payload.purpose !== 'authenticated-session'
    ) {
      return next(new Error('Invalid access token'));
    }

    socket.data.userId = (payload as JwtPayload & { id: string }).id;
    next();
  } catch {
    next(new Error('Invalid or expired access token'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.data.userId as string;
  socket.join(`user:${userId}`);

  console.log(`[Socket] User ${userId} connected`);

  socket.on('disconnect', (reason) => {
    console.log(`[Socket] User ${userId} disconnected: ${reason}`);
  });
});
/////
cron.schedule("0 * * * *", async () => {
  console.log("[Worker] Starting scheduled cleanup...");
  try {
    await UsersRepository.deleteExpiredVerificationTokens();
    console.log("[Worker] Expired OTP tokens cleaned up successfully.");

    const deletedProjects = await AdminRepository.deletePermanentProject();
    console.log(`[Worker] Permanently deleted ${deletedProjects.rowCount ?? 0} projects.`);
    
    const deletedTasks = await TaskRepository.deleteDone();
    console.log(`[Worker] Permanently deleted ${deletedTasks.rowCount ?? 0} tasks.`);
    
    const strikeMember = await TaskRepository.strikeMember();
     console.log(`[Worker] Striked ${strikeMember} members.`);

     const deleteTasksFromProjects = await TaskRepository.deleteTasks();
     console.log(`[Worker] Deleted Tasks that dont have a projectId ${deleteTasksFromProjects.rowCount ?? 0} tasks.`)
    
     const deletedOldNotifications = await NotificationRepository.deleteMarkAsRead();
      console.log(`[Worker] Deleted Notifications that were 7 days old ${deletedOldNotifications.rowCount ?? 0} notifications.`)

    } catch (error) {
    console.error("[Worker] Scheduled cleanup failed:", error);
  }
});
///Routes the Users will use

app.use('/api/auth',usersRouter);
app.use('/api/company',companyRouter)
app.use('/api/admin',adminRouter)
app.use('/api/settings/',settingsRouter)
app.use('/api/tasks/',tasksRouter)
app.use('/api/team/',teamRouter)
app.use("/api", notificationsRouter);
///Routes the Users will use

//// 404 if the user accesses a route that does not exist
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});
app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(error);
  }

  // errors you threw on purpose
  if (error instanceof AppError) {
    httpResponseUtil.error({ res, statusCode: error.statusCode, message: error.message });
    return;
  }

  // broken JSON in the request body
  if ((error as { type?: string })?.type === 'entity.parse.failed') {
    httpResponseUtil.error({ res, statusCode: HTTP_STATUS.BAD_REQUEST, message: 'Invalid JSON' });
    return;
  }

  console.error('Unhandled application error:', error);
  httpResponseUtil.error({
    res,
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message: 'Internal server error',
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
