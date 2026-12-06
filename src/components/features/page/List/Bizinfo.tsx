import {
  Button,
  useContactForm,
  useForm,
  useTextForm,
  useTextInput,
  useToggle,
} from "@/components/forms";
import { Biz } from "@/types";
import { useJusoForm } from "../../forms";
import { AiOutlineEdit } from "react-icons/ai";
import { useCallback, useMemo } from "react";
import { useBizMutation } from "@/lib/queries/biz";
import queryKeys from "@/lib/queries/queryKeys";
import { a } from "@/fn";

const Bizinfo = ({ user_id, ...biz }: Biz & { user_id: string }) => {
  const Ceo = useTextInput({ value: biz.ceo });
  const Name = useTextInput({ value: biz.name });
  const Regi = useTextInput({ value: biz.regi });
  const A = useJusoForm();
  const C = useContactForm();
  const S = useTextForm();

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
      // {value: biz.name, target: 'name', label:"", biz_id:biz.id, user_id},
    ],
    [biz, user_id],
  );
  return (
    <section className="grid md:mobile:grid-cols-2">
      {data.map((item) => (
        <StringSection key={item.label} {...item} />
      ))}{" "}
      {/* <Name.Component {...Name.props} label={{ children: "사업장 이름" }} />
      <Ceo.Component {...Ceo.props} label={{ children: "대표자 이름" }} />
      <Regi.Component
        {...Regi.props}
        label={{ children: "사업자 등록 번호" }}
      />
      <A.Component {...A.props} />
      <Name.Component {...Name.props} label={{ children: "사업장 이름" }} /> */}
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
  const { mutation, cacheUser } = useBizMutation(
    biz_id,
    queryKeys.biz.bizWithAll(biz_id).queryKey,
  );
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
    <div className="p-2 border rounded dark:border-zinc-700 border-zinc-200">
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
