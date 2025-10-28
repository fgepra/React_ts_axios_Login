import React, { useState } from "react";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";

const App: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);

  const toggleForm = () => {
    setIsLogin(!isLogin);
  };

  return (
    <div className="flex items-center justify-center h-[70vh] bg-gray-100 py-2">
      <div className="w-full max-w-sm p-2 bg-white rounded-lg shadow-md">
        {isLogin ? <LoginForm /> : <RegisterForm />}

        <div className="mt-2 text-center">
          {isLogin ? (
            <p className="text-sm text-gray-600">
              계정이 없으신가요?{" "}
              <button
                onClick={toggleForm}
                className="font-medium text-blue-600 hover:text-blue-800"
              >
                회원가입
              </button>
            </p>
          ) : (
            <p className="text-sm text-gray-600">
              이미 계정이 있으신가요?{" "}
              <button
                onClick={toggleForm}
                className="font-medium text-blue-600 hover:text-blue-800"
              >
                로그인
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;