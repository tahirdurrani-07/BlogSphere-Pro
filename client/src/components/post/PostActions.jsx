import { FaEye, FaHeart, FaRegHeart, FaComments } from "react-icons/fa";

const PostActions = ({
  views,
  likes,
  comments,
  isLiked,
  likeLoading,
  onLike,
}) => {
  return (
    <div className="post-actions">

      <div className="action-item">
        <FaEye />
        <span>{views}</span>
      </div>

      <button
        type="button"
        className={`action-item like-btn ${isLiked ? "liked" : ""}`}
        onClick={onLike}
        disabled={likeLoading}
      >
        {isLiked ? <FaHeart /> : <FaRegHeart />}
        <span>{likes}</span>
      </button>

      <div className="action-item">
        <FaComments />
        <span>{comments}</span>
      </div>

    </div>
  );
};

export default PostActions;