import { Button, useToggle } from "@/components/forms";
import {
  lessonQuery,
  organizationQuery,
  parentQuery,
} from "@/lib/queries/client.query";
import { Biz } from "@/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  PropsWithChildren,
  useCallback,
  useEffect,
  useId,
  useMemo,
} from "react";
import { IoAdd, IoTrashOutline } from "react-icons/io5";
import {
  LessonForm,
  useLessonForm,
  useParentForm,
  useSchoolForm,
} from "../../forms";
import { CgSpinner } from "react-icons/cg";
import { twMerge } from "tailwind-merge";
import { AiOutlineEdit } from "react-icons/ai";
import { useLessonMutation } from "@/lib/queries/lessons";
import queryKeys from "@/lib/queries/queryKeys";
import { a, c } from "@/fn";

const BizList = ({ user_id, ...biz }: Biz & { user_id: string }) => {
  const lesson = useQuery(lessonQuery(biz.id));
  const organization = useQuery(organizationQuery(biz.id));
  const parent = useQuery(parentQuery(biz.id));

  const queryClient = useQueryClient();
  useEffect(() => {
    console.log("BizList Cache", {
      keys: queryClient
        .getQueryCache()
        .getAll()
        .map((q) => q.queryKey),
      state: queryClient.getQueryState(lessonQuery(biz.id).queryKey),
    });
  }, [lesson.data, queryClient, biz.id]);

  const L = useLessonForm();
  const O = useSchoolForm();
  const P = useParentForm();

  const sections = useMemo<SectionProps[]>(
    () => [
      {
        data: lesson?.data
          ? lesson.data.map((lesson) => ({
              id: lesson.id,
              name: `[${lesson.sort}] ${lesson.name} \u20A9 ${lesson.price_per_month.toLocaleString()}`,
              value: JSON.stringify(lesson),
            }))
          : [],
        handler: L.Modal.handler,
        title: "수업 목록",
        children: L.Modal.toggled && (
          <L.Modal.Modal>
            <L.Modal.ModalBase>
              <L.Form cancelHandler={L.Modal.handler} biz={biz} />
            </L.Modal.ModalBase>
          </L.Modal.Modal>
        ),
        isPending: lesson.isPending,
      },
      {
        data: [],
        handler: O.Modal.handler,
        title: "학교/직장",
        children: O.Modal.toggled && (
          <O.Modal.Modal>
            <O.Modal.ModalBase>
              <O.Form cancelHandler={O.Modal.handler} isAdmin />
            </O.Modal.ModalBase>
          </O.Modal.Modal>
        ),
        isPending: organization.isPending,
      },
      {
        data: [],
        handler: P.Modal.handler,
        title: "학부모 목록",
        children: P.Modal.toggled && (
          <P.Modal.Modal>
            <P.Modal.ModalBase>
              <P.Form {...P.props} />
            </P.Modal.ModalBase>
          </P.Modal.Modal>
        ),
        isPending: parent.isPending,
      },
    ],
    [L, biz, O, P, lesson, organization, parent],
  );
  return (
    <div className="grid md-mobile:grid-cols-2 gap-2 mt-4">
      {sections.map((section) => (
        <Section {...section} key={section.title} biz={biz} />
      ))}
    </div>
  );
};

export default BizList;

type SectionProps = {
  title: string;
  data: SectionData[];
  handler: () => void;
  isPending: boolean;
} & PropsWithChildren;
type SectionData = { id: string; name: string; value: any };
function Section({
  data,
  handler,
  title,
  children,
  isPending,
  biz,
}: SectionProps & { biz: Biz }) {
  const id = useId();
  return (
    <div>
      <section className="border rounded border-border p-2 space-y-1">
        <div className="flex">
          <label className="text-xs text-zinc-500 flex-1" htmlFor={id}>
            {title}
          </label>
          <Button onClick={handler} id={id}>
            <IoAdd />
          </Button>
        </div>
        {isPending ? (
          <CgSpinner className="animate-spin text-primary text-2xl mx-auto my-5" />
        ) : (
          <>
            {data.length === 0 ? (
              <Button
                onClick={handler}
                isTouchable
                className="w-full h-auto py-5 text-zinc-500 text-xs"
              >
                이곳을 클릭해 추가하세요.
              </Button>
            ) : (
              <ul className="max-h-50 overflow-y-auto">
                {data.map((item, i) => (
                  <Li i={i} {...item} key={item.id} title={title} biz={biz} />
                ))}
              </ul>
            )}
          </>
        )}
      </section>
      {children}
    </div>
  );
}

function Li({
  i,
  name,
  value,
  title,
  biz,
  id,
}: { i: number; title: string; biz: Biz } & SectionData) {
  const { Modal, handler, ModalBase, toggled } = useToggle();
  const l = useLessonMutation(biz.id, queryKeys.lessons(biz.id));
  const onDelete = useCallback(() => {
    c("삭제하시겠습니까?", async () => {
      try {
        if (title === "수업 목록") {
          await l.mutation.mutateAsync({ action: "delete", payload: id });
        } else if (title === "학교/직장") {
          // await
        } else if (title === "학부모 목록") {
          // await
        }
        return a("삭제되었습니다.");
      } catch (error) {
        if (error instanceof Error) a(error.message);
      }
    });
  }, [id, title, l.mutation]);

  return (
    <li
      className={twMerge(
        "text-sm dark:hover:bg-zinc-900 hover:bg-zinc-50 border-border flex items-center",
        i !== 0 && "border-t",
      )}
    >
      <button
        onClick={handler}
        className="flex-1 p-1 items-center gap-2 hover:text-primary"
      >
        <p className="flex-1 text-left">{name}</p>
        <AiOutlineEdit />
      </button>
      <button className="p-1 hover:text-red-500" onClick={onDelete}>
        <IoTrashOutline />
      </button>
      {toggled && (
        <Modal>
          <ModalBase>
            {
              {
                "수업 목록": (
                  <LessonForm
                    biz={biz}
                    cancelHandler={handler}
                    payload={JSON.parse(value)}
                  />
                ),
              }[title]
            }
          </ModalBase>
        </Modal>
      )}
    </li>
  );
}
