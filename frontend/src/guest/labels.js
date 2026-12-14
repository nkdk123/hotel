// Translated labels. t comes from useLang().
const TYPES = ["single", "double", "twin", "family", "suite"];

export const typeLabel = (t, type) => (TYPES.includes(type) ? t(`roomType.${type}`) : type);

// The database stores the block as "A", "B"
export const blockName = (t, block) => {
  if (!block) return "";
  return ["A", "B"].includes(block) ? t(`block.${block}`) : t("block.other", { block });
};
