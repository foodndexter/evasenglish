import { DexyButton, useForm, useDexyInput } from "@/components";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores";
import { getDeviceInfo } from "@/utils/device";
import type { LoginBody, LoginResponse, User } from "@evasenglish/contracts";
import { useUserLoginMutation } from "@evasenglish/queries";
import { useCallback } from "react";

const LoginPage = ({ user }: { user?: User }) => {
  const { isPending, handler, Form } = useForm();

  const Mobile = useDexyInput({ value: "01075910173" });
  const Password = useDexyInput({ value: "123123" });

  const loginFn = useUserLoginMutation(
    async (payload): Promise<LoginResponse> => {
      const res = await apiFetch<LoginResponse>("test", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      useAuthStore.getState().setAccessToken(res.accessToken);
      console.log("user logged in!");
      return res;
    },
    (data) => {
      console.log(data);
    },
  );

  const onSubmit = useCallback(() => {
    handler(async () => {
      try {
        const payload: LoginBody = {
          device: getDeviceInfo(),
          password: Password.value,
          identifier: Mobile.value,
          platform: "WEB",
        };
        const res = await loginFn.mutateAsync(payload);
        console.log(res);
      } catch (error) {
        if (error instanceof Error) alert(error.message);
      }
    });
  }, [handler, Mobile, Password, loginFn]);

  if (user) {
    console.log(user);
    return <h1>User already logged in: {user.id}</h1>;
  }
  return (
    <div className="p-2">
      <Form onSubmit={onSubmit} className="mx-auto max-w-100 space-y-1">
        <Mobile.TextInput {...Mobile.payload} labelComponent="연락처" />
        <Password.TextInput
          {...Password.payload}
          type="password"
          labelComponent="비밀번호"
        />

        <DexyButton
          disabled={isPending}
          type="submit"
          className="h-10 w-full bg-primary dark:bg-primary text-white mt-2"
        >
          로그인
        </DexyButton>
      </Form>
    </div>
  );
};

export default LoginPage;
