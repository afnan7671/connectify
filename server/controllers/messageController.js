import { usersDb } from "./authController.js";

export const messagesDb = [
  {
    id: "m_1",
    senderId: "u_2",
    receiverId: "u_1",
    text: "Hey Alex! Loved your latest Kyoto photos. The glass refractions look incredible! 🏮",
    timestamp: "10:42 AM",
    isRead: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "m_2",
    senderId: "u_1",
    receiverId: "u_2",
    text: "Thanks Marcus! Appreciate it. How is the 3D procedural glass shader coming along?",
    timestamp: "10:45 AM",
    isRead: true,
    createdAt: new Date(Date.now() - 3300000).toISOString(),
  },
  {
    id: "m_3",
    senderId: "u_2",
    receiverId: "u_1",
    text: "It just finished rendering! Pushed my GPU hard but turned out super crisp.",
    timestamp: "10:48 AM",
    isRead: true,
    createdAt: new Date(Date.now() - 3000000).toISOString(),
  },
  {
    id: "m_4",
    senderId: "u_3",
    receiverId: "u_1",
    text: "Hi Alex! Are we still collaborating on the autumn Paris design showcase next week?",
    timestamp: "Yesterday",
    isRead: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const getConversations = (req, res) => {
  try {
    const currentUserId = req.user?.id || "u_1";

    const otherUsers = usersDb.filter((u) => u.id !== currentUserId);

    const conversations = otherUsers.map((otherUser) => {
      const threadMessages = messagesDb.filter(
        (m) =>
          (m.senderId === currentUserId && m.receiverId === otherUser.id) ||
          (m.senderId === otherUser.id && m.receiverId === currentUserId)
      );

      const lastMessage = threadMessages[threadMessages.length - 1];

      return {
        id: `conv_${otherUser.id}`,
        participant: {
          id: otherUser.id,
          name: otherUser.fullname || otherUser.username,
          username: otherUser.username,
          avatar: otherUser.avatar,
          verified: otherUser.verified,
          role: otherUser.role,
        },
        lastMessage: lastMessage
          ? {
              text: lastMessage.text,
              timestamp: lastMessage.timestamp,
              isSender: lastMessage.senderId === currentUserId,
            }
          : {
              text: "Start a conversation on Connectify ✨",
              timestamp: "New",
              isSender: false,
            },
        unreadCount: threadMessages.filter((m) => m.receiverId === currentUserId && !m.isRead).length,
      };
    });

    return res.status(200).json({
      success: true,
      conversations,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMessagesWithUser = (req, res) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { recipientId } = req.params;

    const recipient = usersDb.find((u) => u.id === recipientId || u.username === recipientId);
    const targetId = recipient ? recipient.id : recipientId;

    const thread = messagesDb.filter(
      (m) =>
        (m.senderId === currentUserId && m.receiverId === targetId) ||
        (m.senderId === targetId && m.receiverId === currentUserId)
    );

    thread.forEach((m) => {
      if (m.receiverId === currentUserId) {
        m.isRead = true;
      }
    });

    return res.status(200).json({
      success: true,
      recipient: recipient
        ? {
            id: recipient.id,
            username: recipient.username,
            fullname: recipient.fullname,
            avatar: recipient.avatar,
            role: recipient.role,
          }
        : null,
      messages: thread,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sendMessage = (req, res) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { recipientId, text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: "Message content cannot be empty." });
    }

    const recipient = usersDb.find((u) => u.id === recipientId || u.username === recipientId);
    const targetId = recipient ? recipient.id : recipientId;

    const newMessage = {
      id: `m_${Date.now()}`,
      senderId: currentUserId,
      receiverId: targetId,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    messagesDb.push(newMessage);

    if (recipient && recipient.id !== currentUserId) {
      setTimeout(() => {
        const replies = [
          `Hey! Thanks for messaging. Loving the Connectify real-time feature! ✨`,
          `Got your message! Let's connect more on this project. 🚀`,
          `That sounds great! Checking out your profile now. 🔥`,
          `Awesome! Let me know if you want to collaborate. 💎`,
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];

        messagesDb.push({
          id: `m_reply_${Date.now()}`,
          senderId: recipient.id,
          receiverId: currentUserId,
          text: randomReply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }, 1500);
    }

    return res.status(201).json({
      success: true,
      message: newMessage,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
