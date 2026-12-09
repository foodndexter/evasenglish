import {
  SelectInput,
  SetFn,
  TextInput,
  useForm,
  useSelect,
  useTextInput,
  useToggle,
} from "@/components";
// import { useParentStore } from "@/app/zustand/useParentStore";
import { a, c } from "@/fn";
import { Parent, ParentPayload, parentRelationships } from "@/types";
import { prettifyMobile } from "@/utils";
import { useCallback, useMemo, useState } from "react";
import { IoTrashOutline } from "react-icons/io5";

type Props = {
  S: SelectInput;
  N: TextInput;
  R: SelectInput;
  RI: TextInput;
  M: TextInput;
  isNew: boolean;
  setIsNew: SetFn<boolean>;
  selectedParents: Parent[];
  setSelectedParents: SetFn<Parent[]>;
  name?: string;
};

const Component = ({
  M,
  N,
  R,
  S,
  isNew,
  setIsNew,
  RI,
  selectedParents,
  setSelectedParents,
  name,
}: Props) => {
  const { Form, SubmitArea, handler, isPending } = useForm();
  // const { parents, create } = useParentStore();
  const parents: Parent[] = [];

  const onSubmit = useCallback(() => {
    if (isNew || parents.length === 0) {
      if (R.message) return a(R.message, R.showPicker);
      // if( R.value === '기타')
      if (N.message) return a(N.message, N.focus);
      if (M.message) return a(M.message, M.focus);
      const payload: ParentPayload = {
        mobile: M.value,
        name: N.value,
        relationship: R.value,
        studentIds: [],
      };
      const foundMobile = parents.some((p) => p.mobile === payload.mobile);
      if (foundMobile) {
        const foundName = parents.some((p) => p.name === payload.name);
        if (foundName)
          return a("동일한 이름, 동일한 연락처의 보호자가 존재합니다.");
        return a("동일한 연락처의 보호자가 존재합니다.");
      }
      handler(async () => {
        try {
          // const parent = await create(payload);
          // setSelectedParents((prev) => [parent, ...prev]);
          R.setValue("");
          N.setValue("");
          M.setValue("");

          c("계속해서 보호자를 추가하시겠습니까?", R.showPicker, () =>
            setIsNew(false),
          );
        } catch (error) {
          if (error instanceof Error) a(error.message);
        }
      });
    } else {
      // const found = parents.find( p => p.id === )
      console.log(parents);
    }
  }, [isNew, N, R, M, handler, parents, setIsNew]);
  return (
    <Form onSubmit={onSubmit}>
      {!isNew && parents.length > 0 ? (
        <>
          <S.Component
            {...S.props}
            data={[{ name: "신규", id: "신규" } as Parent, ...parents].map(
              (parent: Parent) => ({
                value: parent.id,
                title:
                  parent.id === "신규"
                    ? parent.name
                    : `[${parent.relationship}] ${parent.name} ${prettifyMobile(parent.mobile)}`,
              }),
            )}
            onChange={(e) => {
              const id = e.target.value;
              S.setValue("");
              if (id === "신규") {
                setIsNew(true);
                R.showPicker();
              }
              const parent = parents.find((p) => p.id === id);
              if (!parent) return;
              setSelectedParents((prev) => {
                const found = prev.some((p) => p.id === parent.id);
                return found
                  ? prev.filter((p) => p.id !== parent.id)
                  : [parent, ...prev];
              });
              //   setSelectedParents(prev => )
              //   setSelectedParents((prev) =>
              //     !parent ? [parent, ...prev] : prev.filter((i) => i.id !== id),
              //   );
            }}
            label={{
              children: "보호자",
            }}
          />
          {selectedParents.length > 0 && (
            <ul>
              {selectedParents.map((parent) => (
                <li key={parent.id}>
                  <button
                    type="button"
                    className="w-full text-sm hover:text-red-500 p-1 hover:bg-zinc-50 rounded dark:hover:bg-zinc-900 items-center"
                    onClick={() => {
                      setSelectedParents((prev) =>
                        prev.filter((p) => p.id !== parent.id),
                      );
                      // S.showPicker();
                    }}
                  >
                    <p className="flex-1 text-left">
                      {parent.id === "신규"
                        ? parent.name
                        : `[${parent.relationship}] ${parent.name} ${prettifyMobile(parent.mobile)}`}
                    </p>
                    <IoTrashOutline />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <R.Component
                {...R.props}
                data={parentRelationships.map((value) => ({
                  value,
                  title: value,
                }))}
                label={{ children: "관계" }}
                containerClassName="w-25 text-sm"
                onChange={(e) => {
                  const value = e.target.value;
                  if (name && name.length > 0) {
                    c(
                      `보호자의 성함을 [둔산 에바즈 ${name} ${value}]로 입력하시겠습니까?`,
                      () => {
                        N.setValue(`둔산 에바즈 ${name} ${value}`);
                        M.focus();
                      },
                      N.focus,
                    );
                  }
                }}
              />
              <N.Component
                {...N.props}
                label={{ children: "보호자 성함" }}
                containerClassName="flex-1"
                messageShown={false}
              />
            </div>
            <M.Component
              {...M.props}
              label={{ children: "연락처" }}
              messageShown={false}
            />
          </div>
          <SubmitArea
            submit="추가"
            isPending={isPending}
            onCancel={() => {
              setIsNew(false);
              S.showPicker();
            }}
          />
        </>
      )}
    </Form>
  );
};
const useParentForm = (p?: { payload?: Parent[]; name?: string }) => {
  const N = useTextInput();
  const RI = useTextInput();
  const M = useTextInput();
  const S = useSelect();
  const R = useSelect();
  const Modal = useToggle();
  const [isNew, setIsNew] = useState(false);
  const [selectedParents, setSelectedParents] = useState(p?.payload ?? []);
  const props = useMemo<Props>(
    () => ({
      N,
      RI,
      M,
      S,
      R,
      isNew,
      selectedParents,
      setSelectedParents,
      setIsNew,
      name: p?.name,
    }),
    [N, RI, M, S, R, isNew, selectedParents, p],
  );
  return {
    Form: Component,
    props,
    selectedParents,
    setSelectedParents,
    Modal,
    // Form:Parentform
  };
};

export default useParentForm;
