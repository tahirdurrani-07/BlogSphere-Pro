import { Link, Navigate } from "react-router-dom";
import {
  FaArrowRight,
  FaBookOpen,
  FaPenFancy,
  FaUsers,
  FaHeart,
  FaChartLine,
} from "react-icons/fa";

const Home = () => {
  // ==========================================
  // Authentication Check
  // ==========================================

  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg,#f8fbff 0%,#eef5ff 100%)",
        padding: "60px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        {/* Hero Section */}

        <div
          style={{
            background: "#ffffff",
            borderRadius: "24px",
            padding: "60px 40px",
            boxShadow: "0 10px 30px rgba(37,99,235,.08)",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: "52px",
              color: "#2563eb",
              marginBottom: "20px",
              fontWeight: "800",
            }}
          >
            Welcome to BlogSphere Pro
          </h1>

          <p
            style={{
              maxWidth: "760px",
              margin: "0 auto",
              color: "#555",
              fontSize: "19px",
              lineHeight: "34px",
            }}
          >
            Discover, create and share high-quality blogs with a
            modern, secure and professional blogging platform.
            Build your audience, express your ideas and manage all
            your content from one place.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "18px",
              marginTop: "40px",
              flexWrap: "wrap",
            }}
          >
            <Link
              to="/posts"
              style={{
                background: "#2563eb",
                color: "#fff",
                padding: "16px 28px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                fontWeight: "600",
              }}
            >
              <FaBookOpen />
              Browse Posts
            </Link>

            <Link
              to="/login"
              style={{
                background: "#16a34a",
                color: "#fff",
                padding: "16px 28px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                fontWeight: "600",
              }}
            >
              <FaArrowRight />
              Get Started
            </Link>
          </div>
        </div>

        {/* Features */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(250px,1fr))",
            gap: "24px",
            marginTop: "45px",
          }}
        ><div
            style={{
              background: "#ffffff",
              borderRadius: "18px",
              padding: "30px",
              textAlign: "center",
              boxShadow: "0 8px 20px rgba(0,0,0,.08)",
            }}
          >
            <FaPenFancy
              style={{
                fontSize: "42px",
                color: "#2563eb",
                marginBottom: "18px",
              }}
            />

            <h3
              style={{
                marginBottom: "12px",
                color: "#1e3a8a",
              }}
            >
              Write Blogs
            </h3>

            <p
              style={{
                color: "#666",
                lineHeight: "28px",
              }}
            >
              Create beautiful blog posts and share your knowledge
              with readers around the world.
            </p>
          </div>

          <div
            style={{
              background: "#ffffff",
              borderRadius: "18px",
              padding: "30px",
              textAlign: "center",
              boxShadow: "0 8px 20px rgba(0,0,0,.08)",
            }}
          >
            <FaUsers
              style={{
                fontSize: "42px",
                color: "#16a34a",
                marginBottom: "18px",
              }}
            />

            <h3
              style={{
                marginBottom: "12px",
                color: "#1e3a8a",
              }}
            >
              Connect
            </h3>

            <p
              style={{
                color: "#666",
                lineHeight: "28px",
              }}
            >
              Discover talented authors and connect with a growing
              blogging community.
            </p>
          </div>

          <div
            style={{
              background: "#ffffff",
              borderRadius: "18px",
              padding: "30px",
              textAlign: "center",
              boxShadow: "0 8px 20px rgba(0,0,0,.08)",
            }}
          >
            <FaHeart
              style={{
                fontSize: "42px",
                color: "#dc2626",
                marginBottom: "18px",
              }}
            />

            <h3
              style={{
                marginBottom: "12px",
                color: "#1e3a8a",
              }}
            >
              Like & Bookmark
            </h3>

            <p
              style={{
                color: "#666",
                lineHeight: "28px",
              }}
            >
              Save your favourite articles and support authors by
              liking their content.
            </p>
          </div>

          <div
            style={{
              background: "#ffffff",
              borderRadius: "18px",
              padding: "30px",
              textAlign: "center",
              boxShadow: "0 8px 20px rgba(0,0,0,.08)",
            }}
          >
            <FaChartLine
              style={{
                fontSize: "42px",
                color: "#9333ea",
                marginBottom: "18px",
              }}
            />

            <h3
              style={{
                marginBottom: "12px",
                color: "#1e3a8a",
              }}
            >
              Grow Faster
            </h3>

            <p
              style={{
                color: "#666",
                lineHeight: "28px",
              }}
            >
              Track your posts, views, likes and comments using your
              professional dashboard.
            </p>
          </div>

        </div>

        {/* Bottom CTA */}

        <div
          style={{
            marginTop: "60px",
            background: "#2563eb",
            borderRadius: "24px",
            padding: "45px 30px",
            textAlign: "center",
          }}
        ><h2
            style={{
              color: "#ffffff",
              fontSize: "36px",
              marginBottom: "18px",
            }}
          >
            Start Your Blogging Journey Today
          </h2>

          <p
            style={{
              color: "#e5edff",
              fontSize: "18px",
              lineHeight: "30px",
              maxWidth: "700px",
              margin: "0 auto 30px",
            }}
          >
            Join BlogSphere Pro and publish professional blogs,
            connect with readers and grow your online presence.
          </p>

          <Link
            to="/register"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              padding: "16px 32px",
              background: "#ffffff",
              color: "#2563eb",
              borderRadius: "12px",
              textDecoration: "none",
              fontWeight: "700",
            }}
          >
            <FaArrowRight />
            Create Free Account
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Home;