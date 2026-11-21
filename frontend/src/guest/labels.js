import { BLOCK_NAMES } from "./brand";

export const TYPE_LABELS = {
  single: "ერთადგილიანი ნომერი",
  double: "ორადგილიანი ნომერი",
  twin: "ორი ცალკე საწოლით",
  family: "საოჯახო ნომერი",
  suite: "ლუქსი",
};

export const blockName = (block) => BLOCK_NAMES[block] || (block ? `კორპუსი ${block}` : "");
