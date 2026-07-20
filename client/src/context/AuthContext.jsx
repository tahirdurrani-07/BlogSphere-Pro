import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem("token") ||
      sessionStorage.getItem("token")
  );

  useEffect(() => {
    const storedUser =
      localStorage.getItem("user") ||
      sessionStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error(error);
      }
    }
  }, []);
  const login = (userData, authToken, remember = true) => {
    setUser(userData);
    setToken(authToken);

    if (remember) {
      localStorage.setItem("token", authToken);
      localStorage.setItem(
        "user",
        JSON.stringify(userData)
      );

      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
    } else {
      sessionStorage.setItem("token", authToken);
      sessionStorage.setItem(
        "user",
        JSON.stringify(userData)
      );

      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);

    if (localStorage.getItem("token")) {
      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );
    }

    if (sessionStorage.getItem("token")) {
      sessionStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );
    }
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;