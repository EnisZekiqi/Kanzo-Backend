import express, { Application} from 'express';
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

const app: Application = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5555;
const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};

export const io = new Server(httpServer, {
  cors: corsOptions,
});

//// Security Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(helmet());
app.use(cors(corsOptions));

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
  const accessToken = getCookie(socket.handshake.headers.cookie, 'accessToken');

  if (!accessToken) {
    return next(new Error('Authentication required'));
  }

  try {
    const payload = jwt.verify(accessToken, process.env.JWT_SECRET!);

    if (typeof payload === 'string' || !('id' in payload)) {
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

httpServer.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
