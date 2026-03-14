import React, { useEffect, useState } from "react";
import "./Feedback.css";
import Service from "./Service";
import showToast from "../../Common/Shared/Utils/ToastNotification";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

const FeedBack = () => {
  const userInfo = useSelector((state) => state?.auth?.user?.userData);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [commentText, setCommentText] = useState("");

  //   helper to format time like "2 days ago"
  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now - past;

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);

    if (seconds < 60) return "just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hr ago`;
    if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
    if (weeks < 5) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
    return `${months} month${months > 1 ? "s" : ""} ago`;
  };

  const allAssignmentList = async () => {
    try {
      const reqData = { limit, page, searchText: searchTerm };
      const response = await Service.allRatingReviewList(reqData);
      if (response?.status === 200 && response?.data?.result) {
        setReviews(response.data.result);
        setTotalPages(response.data.totalPages || 1);
      }
    } catch (err) {
      showToast("error", err?.response?.message || "Failed to fetch reviews");
    }
  };

  const handleEditClick = (review) => {
    setEditingReviewId(review.id);
    setCommentText(review.expertComment || "");
  };

  const handleSaveComment = async (id) => {
    try {
      let reqData={
        feedbackId:id,
        comment: commentText
      };
      const response = await Service.updateCommentService(reqData);
      if (response?.status === 200) {
        showToast("success", response.message);
        setReviews((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, expertComment: commentText } : r
          )
        );
        setEditingReviewId(null);
        setCommentText("");
      }
    } catch (err) {
      showToast("error", err?.response?.message || "Failed to save comment");
    }
  };

  useEffect(() => {
    allAssignmentList();
  }, [page, searchTerm]);

  return (
    <div className="reviews-container">
      <h2>Reviews</h2>

      {/* Search Bar */}
      <div className="search-bar">
        <div className="position-relative">
          <div className="feedback-search-wrapper">
            <input
              type="text"
              placeholder="Search by doctor name..."
              value={searchTerm}
              onChange={(e) => {
                setPage(1);
                setSearchTerm(e.target.value);
              }}
            />
            <span className="feedback-search-icon text-muted">🔍</span>
          </div>
        </div>
      </div>

      <div className="reviews-grid">
        {reviews.length > 0 ? (
          reviews.map((doc) => (
            <div className="review-card" key={doc.id}>
              <h3>Expert : Dr. {doc.doctorName}</h3>
              <Link to={`/appointment/details/${doc?.appointmentId}`}
                className="fw-semibold text-decoration-none" >
              <p>{doc?.appointmentNumber || "N/A"}</p>
              </Link>
              <p className="specialty">Review Tag: {doc.quickTag || "N/A"}</p>
              <div className="stars">
                Rating :
                {"⭐".repeat(doc.rating || 0)}
                {"☆".repeat(5 - (doc.rating || 0))}
              </div>
              <p className="review-text">Comment : &quot;{doc.feedbackText}&quot;</p>
              <div className="review-footer">
                <span className="patient">Patient By - {doc.reviewerName}</span>
                <span className="time">{formatRelativeTime(doc.createdAt)}</span>
              </div>

              {/* Expert Comment Section */}
              <div className="comment-section">
                {editingReviewId === doc.id && userInfo?.role === "Provider"? (
                  <>
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write your comment..."
                    />
                   <div className="comment-actions">
                    <button onClick={() => handleSaveComment(doc.id)}>Save</button>
                    <button onClick={() => setEditingReviewId(null)}>Cancel</button>
                  </div>
                  </>
                ) : (
                  <>
                  <p>
                    <strong className="expert-comment">Expert Comment:</strong>{" "}
                    {doc.expertComment || "No comment yet"}
                  </p>

                  {userInfo?.role === "Provider" && (
                    <button
                      className="edit-comment-btn"
                      onClick={() => handleEditClick(doc)}
                    >
                      {doc.expertComment ? "Edit Comment" : "Add Comment"}
                    </button>
                  )}
                </>

                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center">No reviews available.</p>
        )}
      </div>

      {/* Pagination */}
      {reviews.length > 0 && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            {"<"}
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              className={page === i + 1 ? "active" : ""}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            disabled={page === totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            {">"}
          </button>
        </div>
      )}
    </div>
  );
};

export default FeedBack;
