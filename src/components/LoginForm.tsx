import React, { useState } from "react";
import axios from "axios";

interface LoginFormState {
  userId: string;
  password: string;
  message: string;
}

const LoginForm: React.FC = () => {
  const [state, setState] = useState<LoginFormState>({
    userId: "",
    password: "",
    message: "",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:8080/api/auth/login", {
        username: state.userId,
        password: state.password,
      });

      console.log("로그인 응답:", response.data);

      setState((prev) => ({
        ...prev,
        message: response.data.message || "로그인 성공!",
      }));

      const token = response.data.data?.accessToken;
      if (token) {
        localStorage.setItem("accessToken", token);
      }
    } catch (error: any) {
      console.error("로그인 실패:", error);

      let errorMessage = "로그인 실패: 서버 오류가 발생했습니다.";

      if (error.response) {
        const status = error.response.status;
        const backendMessage = error.response.data?.message;

        if (status === 400 || status === 401) {
          if (backendMessage) {
            errorMessage = `로그인 실패: ${backendMessage}`;
          } else {
            errorMessage = "로그인 실패: 아이디 또는 비밀번호를 확인해주세요.";
          }
        } else if (status === 404) {
          errorMessage = "로그인 실패: 존재하지 않는 사용자입니다.";
        } else if (status === 500) {
          errorMessage = "서버 내부 오류가 발생했습니다.";
        }
      }

      setState((prev) => ({
        ...prev,
        message: errorMessage,
      }));
    }
  };

  const handleCancel = () => {
    setState({ userId: "", password: "", message: "" });
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-2 bg-transparent">
      <div className="w-full max-w-sm p-4 bg-white rounded-lg shadow-md">
        <h2 className="mb-3 text-lg font-semibold text-center text-gray-800">로그인</h2>

        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
              Username
            </label>
            <input
              id="userId"
              type="text"
              value={state.userId}
              onChange={(e) => setState((prev) => ({ ...prev, userId: e.target.value }))}
              required
              className="block w-full px-3 py-1 mt-1 text-gray-700 border border-gray-300 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="아이디를 입력하세요"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={state.password}
              maxLength={12}
              minLength={8}
              onChange={(e) => setState((prev) => ({ ...prev, password: e.target.value }))}
              required
              className="block w-full px-3 py-1 mt-1 text-gray-700 border border-gray-300 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="비밀번호를 입력하세요"
            />
          </div>

          <div className="flex justify-between space-x-2">
            <button
              type="submit"
              className="w-full px-3 py-1 text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="w-full px-3 py-1 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              취소
            </button>
          </div>
        </form>

        {state.message && (
          <div
            className={`mt-3 p-1 rounded-md text-sm text-center ${
              state.message.includes("완료")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {state.message}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginForm;
