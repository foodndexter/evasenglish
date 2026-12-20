"use client";

import { useForm, useSelect, useTextInput } from "@/components";
import { a, c } from "@/fn";
import { Biz, Student, StudentPayload } from "@/types";
import { getDateInputValue, lengthValidator } from "@/utils";
import { useCallback, useState } from "react";
import useJusoForm from "./JusoForm";
import useOrganizationForm from "./useSchoolForm";
import useLessonForm from "./useLessonForm";
import useParentForm from "./useParentForm";
import useMemoForm from "./MemoForm";
import useStudentMutation from "@/lib/queries/useStudentMutation";
// import { useStudentStore } from "@/app/zustand";

type Props = {
  payload?: Student;
  cancelHandler: () => void;
  biz: Biz;
};
const StudentForm = ({ cancelHandler, payload, biz }: Props) => {
  const [students, setStudents] = useState<StudentPayload[]>([]);

  const Name = useTextInput({
    value: payload?.name,
    validator: (v) => lengthValidator(v, "이름을 입력해주세요."),
  });
  const Dob = useTextInput({
    value: getDateInputValue(payload?.dob),
    validator: (v) => lengthValidator(v, "생년월일을 확인해주세요."),
  });
  const Mobile = useTextInput({
    value: payload?.mobile,
    validator: (v) => lengthValidator(v, "연락처를 입력해주세요."),
  });

  const Add = useJusoForm();
  const [addSkipped, setAddSkipped] = useState(false);
  const S = useOrganizationForm({ biz });
  const L = useLessonForm({ biz });
  const P = useParentForm({ name: Name.value, biz });

  const EA = useTextInput({
    value: getDateInputValue(payload?.enrolledAt ?? new Date().getTime()),
  }); //! Enrolled At
  const PD = useSelect({
    value: payload?.paymentDate
      ? payload.paymentDate.toString()
      : new Date().getDate().toString(),
  });
  const DA = useTextInput(); //! Discharged At
  const M = useMemoForm();

  const { Form, SubmitArea, handler, isPending } = useForm();

  const mutation = useStudentMutation(biz);
  const onSubmitBasic = useCallback(() => {
    if (Name.message) return a(Name.message, Name.focus);
    if (Dob.message) return a(Dob.message, Dob.focus);
    if (Mobile.message) return a(Mobile.message, Mobile.focus);

    if (!Add.props.juso)
      return a("주소를 확인해주세요.", Add.props.Keyword.focus);
    if (Add.props.juso.rest.length === 0)
      return a("상세 주소를 입력해주세요.", Add.props.Rest.focus);
  }, [Name, Dob, Mobile, Add]);

  const onSubmit = useCallback(() => {
    const newStudent: StudentPayload = {
      juso: Add.props.juso,
      discharged_at: null,
      dob: new Date(Dob.value).getTime(),
      enrolled_at: new Date(EA.value).getTime(),
      isPinned: null,
      lessons: L.selectedLessons,
      memos: M.memos,
      mobile: Mobile.value,
      name: Name.value,
      parents: [...P.selectedParents, ...P.data],
      paymentDate: parseInt(PD.value),
      schools: S.selectedOrganizations,
    };

    if (Name.message) return a(Name.message, Name.focus);
    if (Dob.message) return a(Dob.message, Dob.focus);
    if (Mobile.message) return a(Mobile.message, Mobile.focus);

    const fn = () => {
      if (lengthValidator(P.selectedParents) && lengthValidator(P.data))
        return a("보호자를 선택해주세요.", P.props.S.showPicker);
      if (lengthValidator(S.organizations))
        return a("학교/직장을 입력해주세요.", S.props.S.showPicker);
      if (lengthValidator(L.selectedLessons))
        return a("수강 클래스를 선택해주세요.", L.props.L.showPicker);

      const newDate = parseInt(EA.value.split("-")[2]).toString();
      if (PD.value !== newDate) {
        if (
          confirm(
            `등록일과 결제일이 다릅니다. 같은 날 [${newDate}일]로 하시겠습니까?`,
          )
        ) {
          PD.setValue(newDate);
        }
      }

      if (lengthValidator(newStudent.memos)) {
        if (confirm("메모를 작성하시겠습니까?")) {
          M.props.setIsAdding(true);
          return M.props.T.focus();
        }
      }

      handler(async () => {
        try {
          if (payload) {
            console.log("edit function");
          } else {
            // await useStudentStore.getState().createStudent([l]);
            await mutation.mutateAsync({
              action: "post",
              payload: [newStudent],
            });
            return console.log(
              "add function",
              newStudent,
              P.data,
              P.selectedParents,
            );
            if (confirm("계속해서 추가하시겠습니까?")) {
              Name.setValue("");
              Mobile.setValue("");
              Dob.setValue(getDateInputValue(new Date().getTime()));
              S.setSelectedOrganizations([]);
              L.setSelectedLessons([]);
              P.setSelectedParents([]);
              M.setMemos([]);
              Name.focus();
              return;
            }
          }
          cancelHandler();
        } catch (error) {
          if (error instanceof Error) {
            a(error.message);
          }
        }
      });
    };

    if ((!Add.props.juso || Add.props.juso.rest.length === 0) && !addSkipped)
      return c("주소를 입력하시겠습니까?", Add.props.Keyword.focus, () => {
        setAddSkipped(true);
        fn();
      });
    fn();
  }, [
    Name,
    Mobile,
    Dob,
    Add,
    S,
    L,
    P,
    PD,
    EA,
    addSkipped,
    payload,
    M,
    cancelHandler,
    handler,
    mutation,
  ]);
  return (
    <div className="space-y-2 p-2">
      <Form onSubmit={onSubmitBasic} className="border">
        <button className="hidden"></button>
        <div className="sm:flex-row gap-2 flex flex-col">
          <div className="flex gap-2">
            <Name.Component
              {...Name.props}
              containerClassName="flex-2"
              label={{ children: "이름" }}
            />
            <Dob.Component
              {...Dob.props}
              containerClassName="flex-1"
              label={{ children: "생년월일" }}
              type="date"
              onChange={(e) => console.log(e.target.value)}
            />
          </div>
          <Mobile.Component
            {...Mobile.props}
            label={{ children: "연락처" }}
            containerClassName="flex-1"
            type="tel"
          />
        </div>
      </Form>
      <div className="flex flex-col gap-2 sm:flex-row max-w-200 mx-auto">
        <div className="w-full">
          <Add.Component {...Add.props} />
        </div>
        <div className="w-full">
          <div className="border border-border rounded">
            <S.Component {...S.props} />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row max-w-200 mx-auto">
        <div className="w-full">
          <div className="border-border border rounded">
            <L.Component {...L.props} />
          </div>
        </div>
        <div className="w-full">
          <div className="border border-border rounded">
            <P.Form {...P.props} />
          </div>
        </div>
      </div>
      <Form className="sm:flex-row border">
        <div className="gap-2 sm:flex-1 flex">
          <EA.Component
            {...EA.props}
            messageShown={false}
            containerClassName="flex-1"
            label={{ children: "원생등록일" }}
            type="date"
            // onChange={(e) => {
            //   const date = parseInt(e.target.value.split("-")[2]);
            //   // setTimeout(
            //   //   () =>
            //   //     c(
            //   //       `결제일도 동일한 ${date}일로 하시겠습니까?`,
            //   //       () => PD.setValue(date.toString()),
            //   //       PD.showPicker,
            //   //     ),
            //   //   300,
            //   // );
            // }}
          />
          <PD.Component
            {...PD.props}
            label={{ children: "결제일" }}
            containerClassName="flex-1"
            data={Array.from({
              length: new Date(
                new Date().getFullYear(),
                new Date().getMonth() + 1,
                0,
              ).getDate(),
            }).map((_, i) => ({
              value: String(i + 1),
              title: i + 1 + "일",
            }))}
          />
        </div>
      </Form>
      <div className="w-full">
        <div className="border border-border rounded">
          <M.Component {...M.props} />
        </div>
      </div>
      <SubmitArea
        onCancel={() =>
          c(
            "취소하시면 작성한 내용이 모두 사라집니다. 그래도 취소하시겠습니까?",
            () => cancelHandler && cancelHandler(),
          )
        }
        onSubmit={onSubmit}
        isPending={isPending}
      />
    </div>
  );
};

export default StudentForm;
