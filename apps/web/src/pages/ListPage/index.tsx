import { useDexylect } from "@/components";
import { useBizStore } from "@/stores";
import type { UserBiz } from "@evasenglish/contracts";

const ListPage = ({ data }: { data: UserBiz[] }) => {
  const { biz } = useBizStore();
  const B = useDexylect();

  return (
    <div className="border">
      <header className="border-b bordered flex">
        <B.Dexylect
          {...B.payload}
          data={data.map((biz) => ({
            value: JSON.stringify(biz),
            title: biz.name,
          }))}
          placeholder="사업장을 선택해주세요."
          selectClassName="bg-transparent border-none"
        />
      </header>
      <section>list here</section>
    </div>
  );
};

export default ListPage;
