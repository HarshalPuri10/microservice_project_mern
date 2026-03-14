import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import "./ChatHistory.css";
import { socketUrl } from "../../../Utils/Environment";
import io from "socket.io-client";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import ConfirmModal from "../../Common/Shared/Components/CustomePopup/ConfirmModal";

const socket = io(`${socketUrl}`, {
  withCredentials: true,
  transports: ["websocket", "polling"]
});

export default function ChatHistory() {
  const userId = useSelector((state) => state.auth.user.userData?._id);
  const [chatList, setChatList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);

  const messagesEndRef = useRef(null);
  const prevChatIdRef = useRef(null);

  // 🔹 Add refs to fix stale closures
  const activeChatRef = useRef(activeChat);
  const userIdRef = useRef(userId);

  useEffect(() => {
    activeChatRef.current = activeChat;
    userIdRef.current = userId;
  }, [activeChat, userId]);

  // Utility functions
  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.split(" ");
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  };

  // 🔹 Fetch chat rooms initially
  useEffect(() => {
    socket.emit("get-chat-room", userId);
    const handleChatRoomList = (data) => {
      if (data?.length) setChatList(data);
    };
    socket.on("chat-room-list", handleChatRoomList);
    return () => socket.off("chat-room-list", handleChatRoomList);
  }, [userId]);

  // 🔹 Handle new message updates (real-time)
  useEffect(() => {
    const handleNewMessage = (message) => {
      if (!message) return;
      setChatList((prev) => {
        const updatedList = prev.map((chat) => {
          const isSender = message?.senderId === userIdRef.current;
          // 🧩 Only the chat that matches message.chatId should be updated
          if (chat?._id === message?.chatId) {
            const isActiveChat =
              chat._id === activeChatRef.current?._id; // only that chat
            return {
              ...chat,
              latestMessage: message,
              unreadCount:
                isSender || isActiveChat
                  ? chat.unreadCount || 0
                  : (chat.unreadCount || 0) + 1
            };
          }
          return chat;
        });
        // Move updated chat to top
        const movedChat = updatedList.find((c) => c._id === message.chatId);
        const others = updatedList.filter((c) => c._id !== message.chatId);
        return [...(movedChat ? [movedChat, ...others] : updatedList)];
      });
      //  If active chat matches, append message to open window
      if (
        activeChatRef.current &&
        message.chatId === activeChatRef.current._id
      ) {
        setMessages((prev) => [...prev, message]);
      }
    };
    const handleAllMessagesResponse = (data) => {
      const allMsgs = data?.body || [];
      setMessages(allMsgs);
      setLoadingMessages(false);
    };

    const handleMessagesRead = ({ chatId }) => {
      setChatList((prev) =>
        prev.map((chat) =>
          chat._id === chatId ? { ...chat, unreadCount: 0 } : chat
        )
      );
    };

    const handleNotification = (notification) => {
      const chatId = notification?.metaData?.chatId;
      const message = {
        message: notification?.message,
        createdAt: new Date().toISOString()
      };
      setChatList((prevChats) => {
        const updated = prevChats.map((chat) => {
          if (chat._id === chatId) {
            return {
              ...chat,
              latestMessage: message,
              unreadCount: (chat.unreadCount || 0) + 1
            };
          }
          return chat;
        });
        const movedChat = updated.find((c) => c._id === chatId);
        const others = updated.filter((c) => c._id !== chatId);
        return [...(movedChat ? [movedChat, ...others] : updated)];
      });

      if (!activeChatRef.current || activeChatRef.current._id !== chatId) {
        showToast("info", `${notification?.title}: ${notification?.message}`);
      }
    };

    socket.on("new-message", handleNewMessage);
    socket.on("new-message-read", handleNewMessage);
    socket.on("all-messages-response", handleAllMessagesResponse);
    socket.on("messages-read", handleMessagesRead);
    socket.on("received-notification", handleNotification);

    return () => {
      socket.off("new-message", handleNewMessage);
      socket.off("new-message-read", handleNewMessage);
      socket.off("all-messages-response", handleAllMessagesResponse);
      socket.off("messages-read", handleMessagesRead);
      socket.off("received-notification", handleNotification);
    };
  }, []);

  // 🔹 Scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🔹 Handle chat selection
  const handleChatClick = (chat) => {
    if (prevChatIdRef.current) {
      socket.emit("leave-chat-room", prevChatIdRef.current);
    }
    socket.emit("join-chat-room", chat._id);
    setActiveChat(chat);
    setMessages([]);
    setLoadingMessages(true);
    socket.emit("all-messages", { chatId: chat._id, page: 1, limit: 500000 });
    socket.emit("read-messages-count", { chatId: chat._id });
    prevChatIdRef.current = chat._id;
  };

  // 🔹 Send message
  const handleSend = () => {
    if (!input.trim() || !activeChat) return;
    const receiverId =
      activeChat?.receiverDetails?._id === userId
        ? activeChat?.senderDetails?._id
        : activeChat?.receiverDetails?._id;

    const messageData = {
      chatId: activeChat._id,
      senderId: userId,
      receiverId: receiverId,
      message: input,
      attachments: null
    };

    socket.emit("new-message", messageData);
    setInput("");
  };

  const toggleMenu = (e, msgId) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === msgId ? null : msgId);
  };

  const handleDeleteMessage = (messageId) => {
    setMessageToDelete(messageId);
    setShowDeleteModal(true);
  };

  const confirmDeleteMessage = () => {
    if (messageToDelete) {
      setMessages((prev) => prev.filter((m) => m._id !== messageToDelete));
      socket.emit("delete-message", {
        messageId: messageToDelete,
        deletedBy: userId
      });
      setOpenMenuId(null);
      setShowDeleteModal(false);
      setMessageToDelete(null);
    }
  };

  const filteredChats = chatList.filter((chat) => {
    const otherUser =
      chat?.senderDetails?._id === userId
        ? chat?.receiverDetails
        : chat?.senderDetails;
    return otherUser?.fullName?.toLowerCase().includes(search.toLowerCase());
  });

  const truncateMessage = (message, limit = 20) => {
    if (!message) return "";
    return message.length > limit
      ? message.substring(0, limit) + "..."
      : message;
  };

  return (
    <>
      <div className="chat-container">
        <div className="chat-list">
          <div className="chat-list-header">
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="chat-list-body">
            {filteredChats.map((chat) => (
              <div
                key={chat._id}
                onClick={() => handleChatClick(chat)}
                className={`chat-list-item ${
                  activeChat?._id === chat._id ? "active" : ""
                }`}
              >
                <div className="avatar initials">
                  {getInitials(chat?.receiverDetails?.fullName)}
                </div>
                <div className="chat-info">
                  <div className="chat-name">
                    {chat?.senderDetails?._id === userId
                      ? chat?.receiverDetails?.fullName
                      : chat?.senderDetails?.fullName}
                    {chat?.unreadCount > 0 && (
                      <span className="unread-badge">{chat?.unreadCount}</span>
                    )}
                  </div>
                  <div className="chat-last">
                    {chat?.latestMessage?.message?.startsWith("http")
                      ? "📎 Attachment"
                      : truncateMessage(chat?.latestMessage?.message, 20)}
                  </div>
                </div>
                <div className="chat-time">
                  {new Date(chat?.latestMessage?.createdAt).toLocaleDateString(
                    "en-GB"
                  )}{" "}
                  |{" "}
                  {new Date(chat?.latestMessage?.createdAt).toLocaleTimeString(
                    [],
                    {
                      hour: "2-digit",
                      minute: "2-digit"
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="chat-window">
          {activeChat ? (
            <>
              <div className="chat-header">
                {activeChat?.receiverDetails?._id === userId
                  ? activeChat?.senderDetails?.fullName
                  : activeChat?.receiverDetails?.fullName}
              </div>
              <div className="chat-messages">
                {loadingMessages ? (
                  <div className="loading-messages">Loading messages...</div>
                ) : (
                  messages.map((msg, index) => {
                    const prevMsg = messages[index - 1];
                    const showDate =
                      !prevMsg ||
                      formatDate(prevMsg.createdAt) !==
                        formatDate(msg.createdAt);
                    return (
                      <React.Fragment key={msg._id}>
                        {showDate && (
                          <div className="chat-date-separator">
                            {formatDate(msg.createdAt)}
                          </div>
                        )}
                        <div
                          className={`message-box ${
                            msg.senderId === userId ||
                            msg.senderDetails?._id === userId
                              ? "outgoing"
                              : "incoming"
                          }`}
                        >
                          <div className="message-header">
                            {(msg.senderId === userId ||
                              msg.senderDetails?._id === userId) && (
                              <div className="menu-container">
                                {/* <span
                                  className="three-dots"
                                  onClick={(e) => toggleMenu(e, msg._id)}
                                >
                                  ⋮
                                </span> */}
                                {openMenuId === msg._id && (
                                  <div className="menu-options">
                                    <div
                                      onClick={() =>
                                        handleDeleteMessage(msg._id)
                                      }
                                    >
                                      Delete Message
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="message-text" style={{ cursor: "pointer" }} onClick={(e) => toggleMenu(e, msg._id)}>{msg.message}</div>
                          <div className="message-time" style={{ cursor: "pointer" }} onClick={(e) => toggleMenu(e, msg._id)}>
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="chat-input">
                <input
                  type="text"
                  placeholder="Type something..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                />
                <button onClick={handleSend}>Send</button>
              </div>
            </>
          ) : (
            <div className="no-chat">Select a chat to start messaging</div>
          )}
        </div>
      </div>

      <ConfirmModal
        show={showDeleteModal}
        message="Are you sure you want to delete this message?"
        onClose={() => {
          setShowDeleteModal(false);
          setMessageToDelete(null);
        }}
        onConfirm={confirmDeleteMessage}
      />
    </>
  );
}
