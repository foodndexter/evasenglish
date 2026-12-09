import {
  Button,
  useContactForm,
  useForm,
  useTextForm,
  useTextInput,
  useToggle,
} from "@/components/forms";
import { Biz, BizContact, BizContactPayload } from "@/types";
import { useJusoForm } from "../../forms";
import { AiOutlineEdit } from "react-icons/ai";
import { useCallback, useMemo } from "react";
import {
  useBizContactMutation,
  useBizMutation,
  useBizSubjectMutation,
} from "@/lib/queries/biz";
import queryKeys from "@/lib/queries/queryKeys";
import { a } from "@/fn";
import { CgSpinner } from "react-icons/cg";
import { twMerge } from "tailwind-merge";

const Bizinfo = ({
  user_id,
  isPending,
  ...biz
}: Biz & { user_id: string; isPending: boolean }) => {
  const A = useJusoForm(biz.juso);
  const C = useContactForm(biz.contacts);
  const S = useTextForm(biz.subjects);

  const { mutation: con_mutation } = useBizContactMutation(
    biz.id,
    queryKeys.user(),
  );

  const { mutation: sub_mutation } = useBizSubjectMutation(
    biz.id,
    queryKeys.user(),
  );

  const isContactDiff = useMemo<boolean>(() => {
    let bool: boolean = false;

    const original = biz.contacts;
    const current = C.contacts;

    if (original.length !== current.length) bool = true;
    const array: (BizContact | BizContactPayload)[] = current.filter(
      (contact) =>
        !original.some(
          (item) => item.value === contact.value && item.sort === contact.sort,
        ),
    );
    if (array.length !== 0) {
      bool = true;
    }
    return bool;
  }, [C.contacts, biz.contacts]);

  const isSubjectDiff = useMemo<boolean>(() => {
    let bool: boolean = false;

    const original = biz.subjects;
    const current = S.data;

    if (original.length !== current.length) bool = true;
    const array: string[] = current.filter(
      (s) => !original.some((item) => item === s),
    );
    if (array.length !== 0) bool = true;

    return bool;
  }, [S.data, biz.subjects]);

  const onSaveJuso = useCallback(() => {}, []);
  const onSaveCon = useCallback(async () => {
    if (C.contacts.length === 0) return a("연락처를 추가해주세요.", C.handler);
    try {
      await con_mutation.mutateAsync({
        action: "put",
        payload: C.contacts,
      });
    } catch (error) {
      if (error instanceof Error) {
        switch (error.message) {
          case `duplicate key value violates unique constraint "biz_contact_biz_id_value_key"`:
            return a("이미 추가한 연락처입니다.");
        }
      }
    }
  }, [con_mutation, C]);

  const onSaveSub = useCallback(async () => {
    if (!isSubjectDiff) return a("변경사항이 없습니다.");
    if (S.data.length === 0) return a("교습과목을 추가해주세요.", S.handler);
    try {
      await sub_mutation.mutateAsync({ action: "put", payload: S.data });
    } catch (error) {
      if (error instanceof Error) {
        switch (error.message) {
          default:
            return a(error.message);
        }
      }
    }
  }, [S, sub_mutation, isSubjectDiff]);

  const data = useMemo<StringSectionProps[]>(
    () => [
      {
        value: biz.name,
        target: "name",
        label: "사업장 이름",
        biz_id: biz.id,
        user_id,
      },
      {
        value: biz.ceo,
        target: "ceo",
        label: "대표자 이름",
        biz_id: biz.id,
        user_id,
      },
      {
        value: biz.regi,
        target: "regi",
        label: "사업자등록번호",
        biz_id: biz.id,
        user_id,
      },
    ],
    [biz, user_id],
  );
  return (
    <section
      className={twMerge(
        "grid md:mobile:grid-cols-2 gap-2 border rounded p-2 dark:border-zinc-700 border-zinc-200",
        isPending && "grid-cols-1",
      )}
    >
      {isPending ? (
        <CgSpinner className="animate-spin text-2xl text-primary mx-auto my-5" />
      ) : (
        <>
          {data.map((item) => (
            <StringSection key={item.label} {...item} />
          ))}
          <A.Trigger title="사업장 주소" className="justify-between">
            <p className="line-clamp-1 text-left">
              {biz.juso.roadAddr + " " + biz.juso.rest}{" "}
            </p>
            <AiOutlineEdit />
          </A.Trigger>
          <div className="space-y-2">
            <C.Component />
            {isContactDiff && (
              <div className="flex justify-end" onClick={onSaveCon}>
                <Button isPrimary className="p-1 text-xs h-auto">
                  저장
                </Button>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <S.Trigger title="교습과목" />
            {isSubjectDiff && (
              <div className="flex justify-end" onClick={onSaveSub}>
                <Button isPrimary className="p-1 text-xs h-auto">
                  저장
                </Button>
              </div>
            )}
          </div>
          {A.toggled && (
            <A.Modal>
              <A.ModalBase>
                <A.Component {...A.props} cancelHandler={onSaveJuso} />
              </A.ModalBase>
            </A.Modal>
          )}
          {C.toggled && (
            <C.Modal>
              <C.ModalBase>
                <C.Form {...C.props} />
              </C.ModalBase>
            </C.Modal>
          )}
          {S.toggled && (
            <S.Modal>
              <S.ModalBase>
                <S.Component {...S.props} onDone={S.handler} />
              </S.ModalBase>
            </S.Modal>
          )}
        </>
      )}
    </section>
  );
};

export default Bizinfo;

type StringSectionProps = {
  value: string;
  label: string;
  validator?: (value: string) => string | null;
  target: keyof Biz;
  biz_id: string;
  user_id: string;
};
function StringSection({
  label,
  target,
  validator,
  value,
  biz_id,
  user_id,
}: StringSectionProps) {
  const { toggled, handler, Trigger } = useToggle();
  const T = useTextInput({ value, validator });
  const { Form, isPending, SubmitArea } = useForm();
  const { mutation, cacheUser } = useBizMutation(biz_id, queryKeys.user());
  const onSubmit = useCallback(async () => {
    if (T.message) return a("다시 한 번 확인해주세요.", T.focus);
    try {
      const updatedBiz = await mutation.mutateAsync({
        action: "patch",
        payload: { [target]: T.value, id: biz_id },
      });
      cacheUser(user_id, updatedBiz as Biz);
      handler();
    } catch (error) {
      if (error instanceof Error) a(error.message);
    }
  }, [T, target, mutation, biz_id, handler, user_id, cacheUser]);
  return (
    <div className="">
      {!toggled ? (
        <Trigger title={label} onClick={T.focus}>
          <div className="flex-1 text-left">{value}</div> <AiOutlineEdit />
        </Trigger>
      ) : (
        <Form
          onSubmit={onSubmit}
          className="flex-row items-end p-0 border-none"
        >
          <T.Component
            {...T.props}
            label={{ children: label }}
            containerClassName="flex-1"
            messageShown={false}
            readOnly={isPending}
          />
          <div>
            <SubmitArea
              onCancel={() => {
                T.setValue(value);
                handler();
              }}
              cancelClassName="min-w-auto"
              submitClassName="px-2"
              submitChildren="수정"
              isPending={isPending}
            />
          </div>
        </Form>
      )}
    </div>
  );
}
