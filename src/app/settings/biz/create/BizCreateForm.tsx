"use client";

import {
  useContactForm,
  useForm,
  useTextForm,
  useTextInput,
  useToggle,
} from "@/components";
import { useJusoForm } from "@/components/features";
import { Biz } from "@/types";
import { regiValidator } from "@/validators";
import { useCallback } from "react";
import { a } from "@/fn";
import useBizStore from "@/zustand/useBizStore";
import { useAuthStore } from "@/zustand";
import { useRouter } from "next/navigation";

type Props = {
  user_id: string;
  payload?: Biz;
};
const BizCreateForm = ({ user_id, payload }: Props) => {
  const { user, handler: userHandler } = useAuthStore();

  const Name = useTextInput({ value: payload?.name });
  const Regi = useTextInput({
    value: payload?.regi,
    validator: (r) => regiValidator(r),
  });
  const Ceo = useTextInput({ value: payload?.ceo ?? user?.name });
  const Address = useJusoForm();
  const Add_Modal = useToggle();
  const Sub = useTextForm();
  const Sub_Modal = useToggle();
  const Con = useContactForm(
    user ? [{ name: "", sort: "MOBILE", value: user.mobile }] : undefined,
  );

  const { Form, isPending, handler, SubmitArea } = useForm();

  const router = useRouter();

  const onSubmit = useCallback(() => {
    if (!user || !user_id) return a("Not a User!");
    if (Name.message) return a("사업장 이름을 확인해주세요.", Name.focus);
    if (Ceo.message) return a("대표자 성함을 확인해주세요.", Ceo.focus);
    if (Regi.message) return a(Regi.message, Regi.focus);
    if (!Address.props.juso || Address.props.juso.rest.length === 0)
      return a("사업장 주소를 확인해주세요.", Add_Modal.handler);
    if (Sub.data.length === 0)
      return a("교습 과목을 입력해주세요.", Sub_Modal.handler);
    handler(async () => {
      try {
        const res = await fetch("/api/biz", {
          method: "POST",
          body: JSON.stringify({
            name: Name.value,
            ceo: Ceo.value,
            regi: Regi.value,
            juso: Address.props.juso,
            subjects: Sub.data,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          switch (data.message) {
            case 'duplicate key value violates unique constraint "user_biz_regi_key"':
              return a("이미 가입된 사업장입니다.");
            default:
              return a(data.message);
          }
        }
        useBizStore.getState().handler(data);
        userHandler({ ...user, biz: [...user.biz, data] });
        router.back();
      } catch (error) {
        if (error instanceof Error) {
          console.log(error.message);
          switch (error.message) {
            case 'duplicate key value violates unique constraint "user_biz_regi_key"':
              return a("이미 가입된 사업장입니다.");
            default:
              return a(error.message);
          }
        }
      }
    });
  }, [
    handler,
    Name,
    Regi,
    Ceo,
    Address,
    Add_Modal,
    Sub,
    Sub_Modal,
    user_id,
    user,
    userHandler,
    router,
  ]);
  return (
    <>
      <Form>
        <div className="flex flex-col gap-2 md-mobile:flex-row">
          <div className="flex gap-2">
            <Name.Component
              {...Name.props}
              label={{ children: "사업장 이름" }}
              messageShown={false}
            />
            <Ceo.Component
              {...Ceo.props}
              label={{ children: "대표자 성함" }}
              messageShown={false}
            />
          </div>
          <Regi.Component
            {...Regi.props}
            label={{ children: "사업자등록번호" }}
          />
        </div>
        <div className="space-y-2 gap-2 grid md-mobile:grid-cols-2">
          <Add_Modal.Trigger
            title="사업장 주소"
            button={
              Address.props.juso
                ? `${Address.props.juso.roadAddr}, ${Address.props.juso.rest}`
                : "주소 찾기"
            }
          />
          <Sub.Trigger
            title="교습 과목"
            button={"추가하기"}
            handler={Sub_Modal.handler}
          />
        </div>
        <div className="grid md-mobile:grid-cols-2">
          <Con.Component />
        </div>
        <SubmitArea onSubmit={onSubmit} isPending={isPending} />
      </Form>
      {Add_Modal.toggled && (
        <Add_Modal.Modal>
          <Add_Modal.ModalBase>
            <Address.Component
              {...Address.props}
              cancelHandler={Add_Modal.handler}
            />
          </Add_Modal.ModalBase>
        </Add_Modal.Modal>
      )}
      {Sub_Modal.toggled && (
        <Sub_Modal.Modal>
          <Sub_Modal.ModalBase>
            <Sub.Component {...Sub.props} onDone={Sub_Modal.handler} />
          </Sub_Modal.ModalBase>
        </Sub_Modal.Modal>
      )}
      {Con.toggled && (
        <Con.Modal>
          <Con.ModalBase>
            <Con.Form {...Con.props} />
          </Con.ModalBase>
        </Con.Modal>
      )}
    </>
  );
};

export default BizCreateForm;
