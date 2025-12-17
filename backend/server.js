import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import { v4 as uuidv4 } from 'uuid';

const app = express();
app.use(cors());
app.use(express.json());

let participants = []; // In-memory storage (замени на DB позже)
let matches = []; // Результаты матчинга

// Публичный эндпоинт: добавить участника из формы
app.post('/api/participants', (req, res) => {
  const { name, email, wishes } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Имя и email обязательны' });
  }
  const newParticipant = { id: uuidv4(), name, email, wishes: wishes || '' };
  participants.push(newParticipant);
  res.status(201).json(newParticipant);
});

// Админ: получить всех участников
app.get('/api/participants', (req, res) => {
  res.json(participants);
});

// Админ: редактировать участника
app.put('/api/participants/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, wishes } = req.body;
  const index = participants.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Не найдено' });
  participants[index] = { ...participants[index], name, email, wishes };
  res.json(participants[index]);
});

// Админ: удалить участника
app.delete('/api/participants/:id', (req, res) => {
  const { id } = req.params;
  participants = participants.filter(p => p.id !== id);
  res.status(204).send();
});

// Админ: сгенерировать матчинг
app.post('/api/match', (req, res) => {
  if (participants.length < 2) {
    return res.status(400).json({ error: 'Нужны хотя бы 2 участника' });
  }
  // Fisher-Yates shuffle
  const shuffled = [...participants].sort(() => 0.5 - Math.random());
  // Cycle: каждый дарит следующему, последний — первому (нет самовыбора)
  matches = shuffled.map((giver, index) => ({
    giver: giver,
    receiver: shuffled[(index + 1) % shuffled.length]
  }));
  res.json(matches);
});

// Админ: получить матчинг
app.get('/api/match', (req, res) => {
  res.json(matches);
});

// Админ: разослать emails
app.post('/api/send-emails', (req, res) => {
  if (matches.length === 0) {
    return res.status(400).json({ error: 'Сначала сгенерируйте матчинг' });
  }

  // Настрой Nodemailer (замени на свои данные Gmail)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'your-email@gmail.com', // Твой Gmail
      pass: 'your-app-password' // App Password из Google (не обычный пароль, настрой в аккаунте: 2FA -> App Passwords)
    }
  });

  const promises = matches.map(({ giver, receiver }) => {
    const mailOptions = {
      from: 'your-email@gmail.com',
      to: giver.email,
      subject: 'Твой Secret Santa!',
      text: `Привет, ${giver.name}! Ты даришь подарок ${receiver.name}. Пожелания: ${receiver.wishes || 'Нет пожеланий'}.`
    };
    return transporter.sendMail(mailOptions);
  });

  Promise.all(promises)
    .then(() => res.json({ success: 'Emails разосланы' }))
    .catch(err => res.status(500).json({ error: 'Ошибка рассылки: ' + err.message }));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));