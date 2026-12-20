import {
  Button,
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
import { parentQuery } from "@/lib/queries/client.query";
import useParentQuery from "@/lib/queries/parent.query";
import { Biz, Parent, ParentPayload, parentRelationships } from "@/types";
import { prettifyMobile } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { IoSearch, IoTrashOutline } from "react-icons/io5";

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
  biz: Biz;
  data: ParentPayload[];
  setData: SetFn<ParentPayload[]>;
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
  biz,
}: Props) => {
  const { Form, SubmitArea, handler, isPending } = useForm();
  // const { parents, create } = useParentStore();
  const { data, error } = useQuery(parentQuery(biz.id));
  const parents = useMemo(() => data ?? [], [data]);

  const mutation = useParentQuery(biz);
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
          const parent = await mutation.mutateAsync({
            action: "post",
            payload: [payload],
          });
          console.log(parent);

          // setSelectedParents((prev) => [parent[0], ...prev]);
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
                      `보호자의 성함을 [에바즈 ${name} ${value}]로 입력하시겠습니까?`,
                      () => {
                        N.setValue(`에바즈 ${name} ${value}`);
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
const useParentForm = (p: { payload?: Parent[]; name?: string; biz: Biz }) => {
  const N = useTextInput();
  const RI = useTextInput();
  const M = useTextInput();
  const S = useSelect();
  const R = useSelect();
  const Modal = useToggle();
  const [isNew, setIsNew] = useState(false);
  const [selectedParents, setSelectedParents] = useState(p?.payload ?? []);
  const [data, setData] = useState<ParentPayload[]>([]);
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
      biz: p.biz,
      data,
      setData,
    }),
    [N, RI, M, S, R, isNew, selectedParents, p, data],
  );

  return {
    Form: Sample,
    props,
    selectedParents,
    setSelectedParents,
    Modal,
    setIsNew,
    Component,
    data,
    setData,
  };
};

export default useParentForm;

function Sample({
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
  biz,
  data: payloads,
  setData,
}: Props) {
  const { Form, SubmitArea, handler, isPending } = useForm();
  // const { parents, create } = useParentStore();
  const [isSearching, setIsSearching] = useState(false);
  const { data, error } = useQuery(parentQuery(biz.id));
  const parents = useMemo(() => data ?? [], [data]);

  const [keyword, setKeyword] = useState(RI.value);
  useEffect(() => {
    const id = setTimeout(() => setKeyword(RI.value), 500);
    return () => {
      clearTimeout(id);
    };
  }, [RI.value]);

  const foundParents = useMemo<(Parent | ParentPayload)[]>(() => {
    const array: (Parent | ParentPayload)[] = [];
    if (keyword.length === 0) {
      return array;
    }
    parents.map((parent) => {
      if (
        parent.name.includes(keyword) ||
        parent.mobile.includes(keyword) ||
        parent.relationship === keyword
      ) {
        array.push(parent);
      }
    });

    return array;
  }, [parents, keyword]);

  const onSearch = useCallback(() => {
    if (!isSearching) {
      setIsSearching(true);
      RI.focus();
      return;
    }
  }, [RI, isSearching]);
  const onSubmit = useCallback(() => {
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
    const some = payloads.some(
      (parent) =>
        parent.relationship === payload.relationship &&
        parent.mobile === payload.mobile,
    );
    if (some)
      return a("이미 존재하는 학부모 입니다.", () => {
        R.setValue("");
        N.setValue("");
        M.setValue("");
        setIsNew(false);
        setIsSearching(true);
        RI.setValue(payload.mobile);
        RI.focus();
      });

    setData((prev) => [payload, ...prev]);
    R.setValue("");
    N.setValue("");
    M.setValue("");
    setIsNew(false);
  }, [R, N, M, RI, setIsNew, setData, payloads]);
  return !isNew ? (
    <div className="p-2">
      <div className="flex gap-2 items-end">
        {isSearching ? (
          <RI.Component
            {...RI.props}
            messageShown={false}
            label={{ children: "보호자 검색 키워드" }}
            containerClassName="flex-1"
            onReset={(keyword) => {
              if (typeof keyword === "string" && keyword.length === 0) {
                setIsSearching(false);
              }
            }}
          />
        ) : (
          <S.Component
            {...S.props}
            label={{ children: "보호자 목록" }}
            containerClassName="flex-1"
            data={[
              { title: "새로운 보호자", value: "new" },
              ...parents.map((parent) => ({
                title: parent.name,
                value: JSON.stringify(parent),
              })),
            ]}
            onChange={(e) => {
              if (e.target.value === "new") {
                S.setValue("");
                R.showPicker();
                setIsNew(true);
              }
            }}
          />
        )}
        {(parents.length || payloads.length) > 0 && (
          <Button isTouchable className="border size-10" onClick={onSearch}>
            <IoSearch />
          </Button>
        )}
      </div>
      {foundParents.length > 0 && (
        <ul>
          {foundParents.map((parent, index) => (
            <li key={index}>
              <button>
                {index + 1} [{parent.relationship}] {parent.name}{" "}
                {parent.mobile}
              </button>
            </li>
          ))}
        </ul>
      )}
      {payloads.length > 0 && (
        <ul className="mt-2">
          {payloads.map((parent) => (
            <li key={parent.mobile}>
              <button
                type="button"
                className="w-full text-sm hover:text-red-500 p-1 hover:bg-zinc-50 rounded dark:hover:bg-zinc-900 items-center"
                onClick={() => {
                  setData((prev) =>
                    prev.filter((p) => p.mobile !== parent.mobile),
                  );
                  // S.showPicker();
                }}
              >
                <p className="flex-1 text-left">
                  [{parent.relationship}] {parent.name}{" "}
                  {prettifyMobile(parent.mobile)}
                </p>
                <IoTrashOutline />
              </button>
            </li>
          ))}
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
    </div>
  ) : (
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
                    return c(
                      `보호자의 성함을 [에바즈 ${name} ${value}]로 입력하시겠습니까?`,
                      () => {
                        N.setValue(`에바즈 ${name} ${value}`);
                        M.focus();
                      },
                      N.focus,
                    );
                  }
                  N.focus();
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
              c(
                "지금 취소하시면 작성하던 내용은 사라집니다. 취소하시겠습니까?",
                () => {
                  setIsNew(false);
                  R.setValue("");
                  N.setValue("");
                  M.setValue("");
                  S.showPicker();
                },
              );
            }}
          />
        </>
      )}
    </Form>
  );
}
