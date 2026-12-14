import { BRIEF_WEIGHTS, referenceScore } from "@aihot/industry/briefs";
import type { ReviewedReport } from "@aihot/industry/reviewed";
import { useT } from "@aihot/web/lib/i18n";

type Props = Pick<ReviewedReport, "ratings" | "category"> & { original?: string };

export function ReferenceDetails({ ratings, category, original }: Props) {
  const t = useT();
  const weights = BRIEF_WEIGHTS[category];
  const dimensions = [
    t("实质分量", "Substance"), t("信息增量", "Novelty"), t("证据强度", "Evidence"),
    t("相关面", "Relevance"), t("可用性", "Utility"),
  ];
  return (
    <details className="relative mt-1 text-ui-caption-lg text-ink-3">
      <summary className="flex min-h-11 w-fit cursor-pointer items-center text-accent lg:min-h-8 touch:min-h-11">
        {original ? t("原题与评分依据", "Original title and ratings") : t("评分依据", "Score breakdown")}
      </summary>
      <div className="mb-1 rounded-tile bg-bg-sunk px-3 py-2 leading-relaxed">
        {original && <p className="mb-1 break-words font-medium text-ink">{original}</p>}
        <p>{t("五项均为预设参考值，每项 0–10 分。乘以所属分类的权重后相加，供安排阅读顺序。", "Each preset rating is 0–10. The category weights determine the total for reading priority.")}</p>
        <ul className="my-2 flex flex-wrap gap-x-4 gap-y-1 text-ink-2">
          {dimensions.map((label, i) => (
            <li key={label} className="num whitespace-nowrap">{label} {ratings[i]} × {weights[i]} = {ratings[i]! * weights[i]!}</li>
          ))}
        </ul>
        <p className="font-medium text-ink">{t(`合计 ${referenceScore(category, ratings)} / 100`, `Total ${referenceScore(category, ratings)} / 100`)}</p>
        <p>{t("证据强度只是其中一项。信源稳定性、实时热度与研发优先级另行判断。", "Evidence is one factor. Source health, live popularity and R&D priority are assessed separately.")}</p>
      </div>
    </details>
  );
}
