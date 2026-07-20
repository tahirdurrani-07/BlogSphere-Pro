import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Posts from "./pages/Posts";
import SinglePost from "./pages/SinglePost";
import Profile from "./pages/Profile";
import MyPosts from "./pages/MyPosts";
import Bookmarks from "./pages/Bookmarks";
import CreatePost from "./pages/CreatePost";
import EditPost from "./pages/EditPost";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      {/* Main Layout */}
      <Route element={<MainLayout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />

        <Route
          path="/posts"
          element={<Posts />}
        />

        <Route
          path="/posts/:id"
          element={<SinglePost />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* Protected Routes */}
        <Route
          element={<ProtectedRoute />}
        >
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="/my-posts"
            element={<MyPosts />}
          />

          <Route
            path="/bookmarks"
            element={<Bookmarks />}
          />

          <Route
            path="/create-post"
            element={<CreatePost />}
          />

          <Route
            path="/edit-post/:id"
            element={<EditPost />}
          />
        </Route>

        {/* 404 */}
        <Route
          path="*"
          element={<NotFound />}
        />
      </Route>
    </Routes>
  );
}

export default App;