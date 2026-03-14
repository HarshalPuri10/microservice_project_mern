import React, { useRef, useState, useEffect } from "react";
import { FiX } from "react-icons/fi";
import { useSelector } from "react-redux";
import "./Communication.css";

export default function ChatScreen({ onClick, chatId, receiverId, socket }) {
  const userId = useSelector((state) => state.auth.user.userData?._id);
  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [_messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const limit = 50;

  // -------- Fetch messages --------
  const fetchMessages = (pageToFetch = 1) => {
    if (!socket || !chatId || !hasMore) return;

    socket.emit("all-messages", { chatId, page: pageToFetch, limit });
  };
  useEffect(() => {
    if (socket && chatId) {
      socket.emit("read-messages-count", { chatId });
    }
  }, [socket, chatId]);

  // -------- On chat open --------
  useEffect(() => {
    if (!socket || !chatId) return;
    setPage(1);
    setHasMore(true);
    setMessages([]);
    // join chat room
    socket.emit("join-chat-room", chatId);
    // fetch first batch
    fetchMessages(1);
    // socket listeners
    const handleNewMessage = (data) => {
      const message = data.body || data;
      if (message.chatId === chatId) {
        setMessages((prev) => [...prev, message]);
      }
    };
    const handleAllMessagesResponse = (data) => {
      const allMsgs = data.body || [];
      if (allMsgs.length === 0) {
        setHasMore(false);
        return;
      }
      setMessages((prev) => {
        if (prev.length === 0) {
          // first load
          return allMsgs;
        } else {
          // prepend old messages
          return [...allMsgs, ...prev];
        }
      });
      // setMessages((prev) => {
      //   const combined = [...allMsgs, ...prev];
      //   const unique = combined.filter(
      //     (v, i, arr) => arr.findIndex(m => m._id === v._id) === i
      //   );
      //   return unique;
      // });
    };
    socket.on("new-message-read", handleNewMessage);
    socket.on("all-messages-response", handleAllMessagesResponse);
    return () => {
      socket.emit("leave-chat-room", chatId);
      socket.off("new-message-read", handleNewMessage);
      socket.off("all-messages-response", handleAllMessagesResponse);
    };
  }, [socket, chatId]);   //  only these
  // -------- Auto scroll to bottom --------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [_messages]);

  // -------- Infinite scroll for old messages --------
  const handleScroll = () => {
    if (!messagesContainerRef.current || !hasMore) return;

    if (messagesContainerRef.current.scrollTop === 0) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMessages(nextPage);
    }
  };

  // -------- Send message --------
  const handleSend = () => {
    if (!input.trim() || !socket) return;

    const messageData = {
      chatId,
      senderId: userId,
      receiverId: receiverId,
      message: input,
      attachments: null
    };

    socket.emit("new-message", messageData);
    setInput("");
  };

  return (
    <div className="chat-overlay">
      <div className="chat-popup">
        {/* Header */}
        <div className="vchat-header">
          <h3>Chat</h3>
          <button className="chat-close-btn" onClick={onClick}>
            <FiX />
          </button>
        </div>

        {/* Messages */}
        <div
          className="messages"
          ref={messagesContainerRef}
          onScroll={handleScroll}
        >
          {_messages.map((msg, index) => (
            <div
              key={`${msg._id}-${index}`}
              className={`message ${
                msg?.senderId === userId || msg?.senderDetails?._id === userId
                  ? "outgoing"
                  : "incoming"
              }`}
            >
              <p>{msg?.message}</p>
              <span className="time">
                {msg?.createdAt
                  ? new Date(msg.createdAt).toLocaleString([], {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false
                    })
                  : ""}
              </span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="input-bar">
          <input
            type="text"
            placeholder="Type a message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <button onClick={handleSend}>Send</button>
        </div>
      </div>
    </div>
  );
}
