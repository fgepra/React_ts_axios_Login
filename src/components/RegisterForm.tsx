import React, { useState } from "react";
import axios from "axios";

interface RegisterFormState {
  userId: string;
  password: string;
  confirmPassword: string;
  nickname: string;
  email: string;
  message: string;
  errors: {
    userId?: string;
    password?: string;
    confirmPassword?: string;
    email?: string;
  };
}

const RegisterForm: React.FC = () => {
  const [state, setState] = useState<RegisterFormState>({
    userId: "",
    password: "",
    confirmPassword: "",
    nickname: "",
    email: "",
    message: "",
    errors: {},
  });

  // Username 유효성 검사: 영문으로 시작, 영문+숫자+일부특수문자(-,_), 6~10글자
  const validateUserId = (userId: string): string | null => {
    if (userId.length < 6 || userId.length > 10) {
      return "아이디는 6~10글자여야 합니다.";
    }
    if (!/^[a-zA-Z]/.test(userId)) {
      return "아이디는 영문으로 시작해야 합니다.";
    }
    if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(userId)) {
      return "아이디는 영문, 숫자, -, _ 만 사용 가능합니다.";
    }
    return null;
  };

  // Password 유효성 검사: 8~12글자, SQL 인젝션 특수문자 차단
  const validatePassword = (password: string): string | null => {
    if (password.length < 8 || password.length > 12) {
      return "비밀번호는 8~12글자여야 합니다.";
    }
    // SQL 인젝션 관련 특수문자 차단: ', ", ;, --, /*, */, =, <, >
    if (/['";=<>]|--|(\/\*)|\*\//.test(password)) {
      return "사용할 수 없는 특수문자가 포함되어 있습니다.";
    }
    return null;
  };

  // Email 유효성 검사
  const validateEmail = (email: string): string | null => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "올바른 이메일 형식이 아닙니다.";
    }
    return null;
  };

  // 입력값 변경 핸들러
  const handleInputChange = (field: keyof RegisterFormState, value: string) => {
    setState((prev) => ({
      ...prev,
      [field]: value,
      errors: { ...prev.errors, [field]: undefined },
    }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // 유효성 검사
    const userIdError = validateUserId(state.userId);
    const passwordError = validatePassword(state.password);
    const emailError = validateEmail(state.email);
    const confirmPasswordError =
      state.password !== state.confirmPassword ? "비밀번호가 일치하지 않습니다." : null;

    if (userIdError || passwordError || emailError || confirmPasswordError) {
      setState((prev) => ({
        ...prev,
        errors: {
          userId: userIdError || undefined,
          password: passwordError || undefined,
          confirmPassword: confirmPasswordError || undefined,
          email: emailError || undefined,
        },
        message: "입력값을 확인해주세요.",
      }));
      return;
    }

    try {
      const response = await axios.post("http://localhost:8080/api/auth/register", {
        username: state.userId,
        password: state.password,
        email: state.email,
        nickname: state.nickname,
      });

      setState((prev) => ({
        ...prev,
        message: response.data.message || "회원가입이 완료되었습니다.",
        errors: {},
      }));
    } catch (error) {
      const axiosError = error as any;
      console.error(axiosError);
      setState((prev) => ({
        ...prev,
        message: "회원가입 실패: " + (axiosError.response?.data?.message || "서버 오류"),
      }));
    }
  };

  const handleCancel = () => {
    setState({
      userId: "",
      password: "",
      confirmPassword: "",
      nickname: "",
      email: "",
      message: "",
      errors: {},
    });
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-2 bg-transparent">
      <div className="w-full max-w-sm p-4 bg-white rounded-lg shadow-md">
        <h2 className="mb-3 text-lg font-semibold text-center text-gray-800">회원가입</h2>

        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
              Username
            </label>
            <input
              id="userId"
              type="text"
              value={state.userId}
              onChange={(e) => handleInputChange("userId", e.target.value)}
              required
              maxLength={10}
              minLength={6}
              className={`block w-full px-3 py-1 mt-1 text-gray-700 bg-gray-50 border rounded-md focus:outline-none focus:ring-1 ${
                state.errors.userId
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="영문 시작, 6~10글자"
            />
            {state.errors.userId && (
              <p className="mt-1 text-xs text-red-600">{state.errors.userId}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              maxLength={12}
              minLength={8}
              value={state.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              required
              className={`block w-full px-3 py-1 mt-1 text-gray-700 bg-gray-50 border rounded-md focus:outline-none focus:ring-1 ${
                state.errors.password
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="8~12글자"
            />
            {state.errors.password && (
              <p className="mt-1 text-xs text-red-600">{state.errors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              Password 확인
            </label>
            <input
              id="confirmPassword"
              type="password"
              minLength={8}
              value={state.confirmPassword}
              onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
              required
              className={`block w-full px-3 py-1 mt-1 text-gray-700 bg-gray-50 border rounded-md focus:outline-none focus:ring-1 ${
                state.errors.confirmPassword
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="비밀번호를 다시 입력하세요"
            />
            {state.errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">{state.errors.confirmPassword}</p>
            )}
          </div>

          <div>
            <label htmlFor="nickname" className="block text-sm font-medium text-gray-700">
              Nickname
            </label>
            <input
              id="nickname"
              type="text"
              value={state.nickname}
              onChange={(e) => handleInputChange("nickname", e.target.value)}
              required
              className="block w-full px-3 py-1 mt-1 text-gray-700 border border-gray-300 rounded-md bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="닉네임을 입력하세요"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={state.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              required
              className={`block w-full px-3 py-1 mt-1 text-gray-700 bg-gray-50 border rounded-md focus:outline-none focus:ring-1 ${
                state.errors.email
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="example@email.com"
            />
            {state.errors.email && (
              <p className="mt-1 text-xs text-red-600">{state.errors.email}</p>
            )}
          </div>

          <div className="flex justify-between space-x-2">
            <button
              type="submit"
              className="w-full px-3 py-1 text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              회원가입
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
              state.message.includes("실패") || state.message.includes("확인")
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {state.message}
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterForm;