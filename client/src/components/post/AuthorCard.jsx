import { FaUserCircle, FaCalendarAlt } from "react-icons/fa";

const AuthorCard = ({ author, createdAt }) => {
  return (
    <div className="author-card">

      <div className="author-avatar">
        <FaUserCircle />
      </div>

      <div className="author-info">

        <h4>{author?.name || "Unknown Author"}</h4>

        <p>
          <FaCalendarAlt />
          {" "}
          {new Date(createdAt).toLocaleDateString()}
        </p>

      </div>

    </div>
  );
};

export default AuthorCard;