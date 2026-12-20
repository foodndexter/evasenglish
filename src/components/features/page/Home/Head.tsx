import { Button, SelectInput, useToggle } from "@/components/forms";
import { Biz, BizUser } from "@/types";
import { useRouter } from "next/navigation";
import { IoAdd, IoBusinessOutline, IoFilterOutline } from "react-icons/io5";
import { LessonForm, SchoolForm, StudentForm } from "../../forms";

type Props = {
  B: SelectInput;
  user: BizUser;
  biz: Biz | null;
};
const Head = ({ B, user, biz }: Props) => {
  const router = useRouter();
  const O = useToggle();
  const F = useToggle();
  const Add_Student = useToggle();
  const Add_Lesson = useToggle();
  const Add_Organization = useToggle();
  const Add_Parent = useToggle();
  return (
    <header>
      {user?.biz.length > 0 ? (
        <div className="flex gap-2 items-end">
          <B.Component
            {...B.props}
            data={user.biz.map(({ id, name }) => ({
              title: name,
              value: id,
            }))}
            label={{
              children: (
                <>
                  <IoBusinessOutline /> 사업장
                </>
              ),
            }}
          />
          {biz && (
            <div className="flex-1 flex gap-2 justify-end">
              <Button
                isTouchable
                className="size-10 rounded-md"
                onClick={F.handler}
              >
                <IoFilterOutline />
              </Button>
              <Button isTouchable className="size-10 " onClick={O.handler}>
                <IoAdd />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <Button
          isTouchable
          className="border px-2 text-xs"
          onClick={() => router.push("/settings/biz/create")}
        >
          등록된 사업장이 없습니다. 사업장 추가하기
        </Button>
      )}
      {O.toggled && (
        <O.Modal>
          <O.ModalBase className="p-2 grid grid-cols-2 gap-2">
            {["학생", "학교/직장", "클래스", "학부모"].map((target) => (
              <Button
                className="h-20"
                isTouchable
                key={target}
                onClick={() => {
                  O.handler();
                  switch (target) {
                    case "학생":
                      return Add_Student.handler();
                    case "학교/직장":
                      return Add_Organization.handler();
                    case "클래스":
                      return Add_Lesson.handler();
                    case "학부모":
                      return Add_Parent.handler();
                  }
                }}
              >
                {target}
              </Button>
            ))}
          </O.ModalBase>
        </O.Modal>
      )}
      {biz && (
        <>
          {F.toggled && (
            <F.Modal>
              <F.ModalBase>Select Filters</F.ModalBase>
            </F.Modal>
          )}
          {Add_Lesson.toggled && (
            <Add_Lesson.Modal>
              <Add_Lesson.ModalBase className="max-w-75">
                <LessonForm cancelHandler={Add_Lesson.handler} biz={biz} />
              </Add_Lesson.ModalBase>
            </Add_Lesson.Modal>
          )}
          {Add_Organization.toggled && (
            <Add_Organization.Modal>
              <Add_Organization.ModalBase>
                <SchoolForm biz={biz} />
              </Add_Organization.ModalBase>
            </Add_Organization.Modal>
          )}
          {Add_Student.toggled && (
            <Add_Student.Modal>
              <Add_Student.ModalBase>
                <StudentForm biz={biz} cancelHandler={Add_Student.handler} />
              </Add_Student.ModalBase>
            </Add_Student.Modal>
          )}
        </>
      )}
    </header>
  );
};

export default Head;
