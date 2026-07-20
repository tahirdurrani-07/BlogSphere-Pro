import { useState } from "react";
import {
  FaComments,
  FaPaperPlane,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
} from "react-icons/fa";

import {
  addComment,
  updateComment,
  deleteComment,
} from "../../services/postService";

const CommentSection = ({
  postId,
  comments = [],
  setComments,
}) => {
  const user = JSON.parse(localStorage.getItem("user"));

  const currentUserId = user?._id || user?.id;

  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // ===============================
  // Add Comment
  // ===============================
  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setLoading(true);

      const res = await addComment(
        postId,
        newComment
      );

      setComments(res.comments);
      setNewComment("");
    } catch (error) {
      console.error(error);
      alert("Failed to add comment.");
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // Update Comment
  // ===============================
  const handleUpdateComment = async () => {
    if (!editingText.trim()) return;

    try {
      setLoading(true);

      const res = await updateComment(
        postId,
        editingId,
        editingText
      );

      setComments(res.comments);

      setEditingId(null);
      setEditingText("");
    } catch (error) {
      console.error(error);
      alert("Failed to update comment.");
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // Delete Comment
  // ===============================
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) {
      return;
    }

    try {
      setLoading(true);

      const res = await deleteComment(
        postId,
        commentId
      );

      setComments(res.comments);
    } catch (error) {
      console.error(error);
      alert("Failed to delete comment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comment-section">
      <h2>
        <FaComments />
        Comments ({comments.length})
      </h2>

      <div className="comment-input-box">
        <textarea
          placeholder="Write your comment..."
          value={newComment}
          onChange={(e) =>
            setNewComment(e.target.value)
          }
          rows={4}
        />

        <button
          type="button"
          onClick={handleAddComment}
          disabled={loading}
        >
          <FaPaperPlane />
          {loading
            ? "Posting..."
            : "Post Comment"}
        </button>
      </div>{comments.length === 0 ? (
        <div className="no-comments">
          No comments yet. Be the first one to comment.
        </div>
      ) : (
        comments.map((comment) => {
          const commentUserId =
            typeof comment.user === "object"
              ? comment.user?._id
              : comment.user;

          const isOwner =
            currentUserId &&
            commentUserId &&
            commentUserId.toString() ===
              currentUserId.toString();

          return (
            <div
              className="comment-card"
              key={comment._id}
            >
              <h4>
                {comment.user?.name ||
                  "Unknown User"}
              </h4>

              {editingId === comment._id ? (
                <>
                  <textarea
                    rows={3}
                    value={editingText}
                    onChange={(e) =>
                      setEditingText(
                        e.target.value
                      )
                    }
                  />

                  <div className="comment-actions">
                    <button
                      type="button"
                      onClick={handleUpdateComment}
                      disabled={loading}
                    >
                      <FaSave />
                      {loading
                        ? " Saving..."
                        : " Save"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditingText("");
                      }}
                      disabled={loading}
                    >
                      <FaTimes />
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p>{comment.comment}</p>

                  {isOwner && (
                    <div className="comment-actions">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(
                            comment._id
                          );
                          setEditingText(
                            comment.comment
                          );
                        }}
                        disabled={loading}
                      >
                        <FaEdit />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteComment(
                            comment._id
                          )
                        }
                        disabled={loading}
                      >
                        <FaTrash />
                        Delete
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })
      )}</div>
  );
};

export default CommentSection;