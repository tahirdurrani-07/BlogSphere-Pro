import { FaInbox } from "react-icons/fa";

const EmptyState = ({ message = "No Data Found" }) => {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "50px",
        color: "#777",
      }}
    >
      <FaInbox size={50} color="#2563eb" />
      <h2>{message}</h2>
    </div>
  );
};

export default EmptyState;