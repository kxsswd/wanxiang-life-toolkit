export interface SubRegionOption {
  id: string;
  province: string;
  subName: string;
  label: string;
  climateZone: "south" | "central" | "north" | "northeast" | "plateau";
  gridCode: string;
  fuelOffset92: number;
  evPeakPrice: number;
  evFlatPrice: number;
  evValleyPrice: number;
  evServiceFee: number;
  note: string;
}

export const CHINA_SUB_REGIONS: SubRegionOption[] = [
  { id: "gd-prd", province: "广东", subName: "珠三角五市（广深佛莞珠）", label: "广东 · 珠三角五市", climateZone: "south", gridCode: "CN-GD-PRD", fuelOffset92: 0.05, evPeakPrice: 1.18, evFlatPrice: 0.72, evValleyPrice: 0.34, evServiceFee: 0.45, note: "夏季5-10月第一档260度，珠三角快充服务费约0.35-0.55元/度" },
  { id: "gd-ew", province: "广东", subName: "东西两翼及粤北山区", label: "广东 · 东西两翼及粤北", climateZone: "south", gridCode: "CN-GD-EW", fuelOffset92: 0.05, evPeakPrice: 1.10, evFlatPrice: 0.68, evValleyPrice: 0.32, evServiceFee: 0.40, note: "目录电价略低于珠三角，粤北冬季湿冷温差较大" },
  { id: "bj-all", province: "北京", subName: "北京市全域", label: "北京 · 全市", climateZone: "north", gridCode: "CN-BJ-ALL", fuelOffset92: 0.03, evPeakPrice: 1.15, evFlatPrice: 0.74, evValleyPrice: 0.39, evServiceFee: 0.50, note: "普通居民无峰谷，公用充电桩严格执行峰谷电价" },
  { id: "sh-all", province: "上海", subName: "上海市全域", label: "上海 · 全市", climateZone: "central", gridCode: "CN-SH-ALL", fuelOffset92: -0.01, evPeakPrice: 1.12, evFlatPrice: 0.69, evValleyPrice: 0.32, evServiceFee: 0.48, note: "居民谷段22:00-06:00，家用慢充极为划算" },
  { id: "zj-coastal", province: "浙江", subName: "浙北/沿海（杭甬温嘉湖绍）", label: "浙江 · 杭甬温沿海", climateZone: "central", gridCode: "CN-ZJ-ALL", fuelOffset92: 0.00, evPeakPrice: 1.08, evFlatPrice: 0.67, evValleyPrice: 0.30, evServiceFee: 0.40, note: "浙江居民夜间谷电0.288元，梅汛期注意防潮" },
  { id: "zj-inland", province: "浙江", subName: "浙西南山区（金衢丽）", label: "浙江 · 金衢丽山区", climateZone: "central", gridCode: "CN-ZJ-ALL", fuelOffset92: 0.00, evPeakPrice: 1.05, evFlatPrice: 0.65, evValleyPrice: 0.29, evServiceFee: 0.38, note: "山区早春与晚秋物候较沿海略晚3-5天" },
  { id: "js-south", province: "江苏", subName: "苏南地区（宁锡常苏镇）", label: "江苏 · 苏南", climateZone: "central", gridCode: "CN-JS-ALL", fuelOffset92: 0.00, evPeakPrice: 1.06, evFlatPrice: 0.66, evValleyPrice: 0.33, evServiceFee: 0.40, note: "居民21:00起谷电，苏南充电桩密度极高" },
  { id: "js-north", province: "江苏", subName: "苏中/苏北（扬泰通徐淮连盐宿）", label: "江苏 · 苏中苏北", climateZone: "north", gridCode: "CN-JS-ALL", fuelOffset92: 0.00, evPeakPrice: 1.04, evFlatPrice: 0.64, evValleyPrice: 0.32, evServiceFee: 0.35, note: "苏北偏暖温带气候，冬季供暖需求高于苏南" },
  { id: "sc-basin", province: "四川", subName: "川中盆地（成德绵眉乐等）", label: "四川 · 盆地", climateZone: "central", gridCode: "CN-SC-BASIN", fuelOffset92: 0.12, evPeakPrice: 0.96, evFlatPrice: 0.58, evValleyPrice: 0.28, evServiceFee: 0.42, note: "水电丰富，6-10月丰水期电价更低" },
  { id: "sc-plateau", province: "四川", subName: "川西高原（甘孜/阿坝/攀西）", label: "四川 · 川西高原", climateZone: "plateau", gridCode: "CN-SC-BASIN", fuelOffset92: 0.25, evPeakPrice: 0.94, evFlatPrice: 0.56, evValleyPrice: 0.27, evServiceFee: 0.55, note: "高海拔强紫外线、油价略高，物候明显滞后" },
  { id: "nm-west", province: "内蒙古", subName: "蒙西电网（呼包鄂乌巴等）", label: "内蒙古 · 蒙西电网", climateZone: "north", gridCode: "CN-NM-WEST", fuelOffset92: -0.04, evPeakPrice: 0.85, evFlatPrice: 0.52, evValleyPrice: 0.26, evServiceFee: 0.35, note: "蒙西独立电网电价全国偏低，冬季严寒需注意电车续航打折" },
  { id: "nm-east", province: "内蒙古", subName: "蒙东电网（赤通锡兴呼伦贝尔）", label: "内蒙古 · 蒙东电网", climateZone: "northeast", gridCode: "CN-NM-EAST", fuelOffset92: -0.04, evPeakPrice: 0.90, evFlatPrice: 0.56, evValleyPrice: 0.30, evServiceFee: 0.38, note: "属东北电网调度，冬季需用 -20#/-35# 柴油" },
  { id: "he-south", province: "河北", subName: "河北南网（石保沧衡邢邯）", label: "河北 · 河北南网", climateZone: "north", gridCode: "CN-BJ-ALL", fuelOffset92: 0.02, evPeakPrice: 1.02, evFlatPrice: 0.64, evValleyPrice: 0.34, evServiceFee: 0.38, note: "华北平原麦收与秋收节气典型" },
  { id: "he-north", province: "河北", subName: "冀北电网（唐秦廊张承）", label: "河北 · 冀北电网", climateZone: "north", gridCode: "CN-BJ-ALL", fuelOffset92: 0.02, evPeakPrice: 1.00, evFlatPrice: 0.62, evValleyPrice: 0.33, evServiceFee: 0.38, note: "张承坝上地区冬季温差极高" },
  { id: "sn-central", province: "陕西", subName: "关中平原（西安/咸阳/宝鸡/渭南）", label: "陕西 · 关中", climateZone: "north", gridCode: "CN-BJ-ALL", fuelOffset92: -0.08, evPeakPrice: 0.98, evFlatPrice: 0.60, evValleyPrice: 0.31, evServiceFee: 0.38, note: "秦岭北麓气候分界明显" },
  { id: "sn-south", province: "陕西", subName: "陕南汉中/安康/商洛", label: "陕西 · 陕南", climateZone: "central", gridCode: "CN-SC-BASIN", fuelOffset92: -0.06, evPeakPrice: 0.98, evFlatPrice: 0.60, evValleyPrice: 0.31, evServiceFee: 0.38, note: "秦岭以南属亚热带湿润气候，物候接近川北" },
  { id: "yn-central", province: "云南", subName: "滇中及滇南（昆明/玉溪/版纳）", label: "云南 · 滇中滇南", climateZone: "south", gridCode: "CN-SC-BASIN", fuelOffset92: 0.17, evPeakPrice: 0.89, evFlatPrice: 0.55, evValleyPrice: 0.28, evServiceFee: 0.42, note: "四季如春、菌菇与热带水果丰富，油价略高于全国均值" },
  { id: "yn-west", province: "云南", subName: "滇西北高海拔（大理/丽江/迪庆）", label: "云南 · 滇西北", climateZone: "plateau", gridCode: "CN-SC-BASIN", fuelOffset92: 0.22, evPeakPrice: 0.89, evFlatPrice: 0.55, evValleyPrice: 0.28, evServiceFee: 0.48, note: "高海拔强紫外线，昼夜温差大" },
  { id: "xj-north", province: "新疆", subName: "北疆（乌鲁木齐/伊犁/阿勒泰）", label: "新疆 · 北疆", climateZone: "northeast", gridCode: "CN-NM-WEST", fuelOffset92: -0.18, evPeakPrice: 0.78, evFlatPrice: 0.48, evValleyPrice: 0.24, evServiceFee: 0.38, note: "全国油价与电价最低区域之一，冬季需备低温柴油" },
  { id: "xj-south", province: "新疆", subName: "南疆（喀什/阿克苏/库尔勒）", label: "新疆 · 南疆", climateZone: "north", gridCode: "CN-NM-WEST", fuelOffset92: -0.16, evPeakPrice: 0.78, evFlatPrice: 0.48, evValleyPrice: 0.24, evServiceFee: 0.38, note: "干燥少雨昼夜温差大，瓜果糖分极高" },
  { id: "tj-all", province: "天津", subName: "全市", label: "天津 · 全市", climateZone: "north", gridCode: "CN-BJ-ALL", fuelOffset92: 0.02, evPeakPrice: 1.08, evFlatPrice: 0.68, evValleyPrice: 0.35, evServiceFee: 0.42, note: "渤海湾海鲜春秋季最肥美" },
  { id: "cq-all", province: "重庆", subName: "主城及渝东北/渝东南", label: "重庆 · 全市", climateZone: "central", gridCode: "CN-SC-BASIN", fuelOffset92: 0.10, evPeakPrice: 1.04, evFlatPrice: 0.62, evValleyPrice: 0.32, evServiceFee: 0.42, note: "夏季高温持续长，7-8月注意防暑" },
  { id: "sd-all", province: "山东", subName: "胶东半岛及内陆", label: "山东 · 全省", climateZone: "north", gridCode: "CN-JS-ALL", fuelOffset92: -0.01, evPeakPrice: 1.04, evFlatPrice: 0.63, evValleyPrice: 0.31, evServiceFee: 0.38, note: "胶东沿海樱桃海鲜与内陆蔬菜大省" },
  { id: "ha-all", province: "河南", subName: "全省", label: "河南 · 全省", climateZone: "north", gridCode: "CN-JS-ALL", fuelOffset92: 0.03, evPeakPrice: 1.01, evFlatPrice: 0.62, evValleyPrice: 0.31, evServiceFee: 0.36, note: "中原典型四季分明气候" },
  { id: "hb-all", province: "湖北", subName: "全省", label: "湖北 · 全省", climateZone: "central", gridCode: "CN-SC-BASIN", fuelOffset92: 0.03, evPeakPrice: 1.05, evFlatPrice: 0.64, evValleyPrice: 0.32, evServiceFee: 0.40, note: "长江中游梅雨与伏旱明显" },
  { id: "hn-all", province: "湖南", subName: "全省", label: "湖南 · 全省", climateZone: "central", gridCode: "CN-GD-EW", fuelOffset92: -0.02, evPeakPrice: 1.08, evFlatPrice: 0.66, evValleyPrice: 0.34, evServiceFee: 0.42, note: "春寒湿冷、夏秋偏热" },
  { id: "ah-all", province: "安徽", subName: "全省", label: "安徽 · 全省", climateZone: "central", gridCode: "CN-JS-ALL", fuelOffset92: -0.01, evPeakPrice: 1.03, evFlatPrice: 0.63, evValleyPrice: 0.32, evServiceFee: 0.38, note: "皖北近华北、皖南近江南" },
  { id: "jx-all", province: "江西", subName: "全省", label: "江西 · 全省", climateZone: "central", gridCode: "CN-GD-EW", fuelOffset92: -0.01, evPeakPrice: 1.06, evFlatPrice: 0.65, evValleyPrice: 0.33, evServiceFee: 0.40, note: "赣南脐橙11月核心采摘季" },
  { id: "fj-all", province: "福建", subName: "沿海及闽北山区", label: "福建 · 全省", climateZone: "south", gridCode: "CN-GD-PRD", fuelOffset92: 0.00, evPeakPrice: 1.04, evFlatPrice: 0.64, evValleyPrice: 0.31, evServiceFee: 0.40, note: "夏季防台风，沿海海鲜全年丰富" },
  { id: "gx-all", province: "广西", subName: "全省", label: "广西 · 全省", climateZone: "south", gridCode: "CN-GD-EW", fuelOffset92: 0.09, evPeakPrice: 1.05, evFlatPrice: 0.64, evValleyPrice: 0.32, evServiceFee: 0.40, note: "3-4月回南天严重，水果产季极早" },
  { id: "hi-all", province: "海南", subName: "全省", label: "海南 · 全省", climateZone: "south", gridCode: "CN-GD-PRD", fuelOffset92: 1.14, evPeakPrice: 1.24, evFlatPrice: 0.78, evValleyPrice: 0.42, evServiceFee: 0.55, note: "油价含公路通行附加费，新能源车占比极高" },
  { id: "gz-all", province: "贵州", subName: "全省", label: "贵州 · 全省", climateZone: "central", gridCode: "CN-SC-BASIN", fuelOffset92: 0.16, evPeakPrice: 0.96, evFlatPrice: 0.59, evValleyPrice: 0.30, evServiceFee: 0.42, note: "喀斯特多山多雾，夏季凉爽" },
  { id: "sx-all", province: "山西", subName: "全省", label: "山西 · 全省", climateZone: "north", gridCode: "CN-NM-EAST", fuelOffset92: -0.02, evPeakPrice: 0.88, evFlatPrice: 0.54, evValleyPrice: 0.28, evServiceFee: 0.35, note: "煤炭与电力外送大省，电价偏低" },
  { id: "ln-all", province: "辽宁", subName: "全省", label: "辽宁 · 全省", climateZone: "northeast", gridCode: "CN-NM-EAST", fuelOffset92: 0.01, evPeakPrice: 0.98, evFlatPrice: 0.60, evValleyPrice: 0.31, evServiceFee: 0.38, note: "东北出海口，冬季需防路面暗冰" },
  { id: "jl-all", province: "吉林", subName: "全省", label: "吉林 · 全省", climateZone: "northeast", gridCode: "CN-NM-EAST", fuelOffset92: -0.01, evPeakPrice: 0.96, evFlatPrice: 0.59, evValleyPrice: 0.30, evServiceFee: 0.38, note: "冬季严寒，柴油车注意切换低温标号" },
  { id: "hl-all", province: "黑龙江", subName: "全省", label: "黑龙江 · 全省", climateZone: "northeast", gridCode: "CN-NM-EAST", fuelOffset92: 0.02, evPeakPrice: 0.95, evFlatPrice: 0.58, evValleyPrice: 0.30, evServiceFee: 0.38, note: "五常核心产区10月新米上市" },
  { id: "gs-all", province: "甘肃", subName: "全省", label: "甘肃 · 全省", climateZone: "north", gridCode: "CN-NM-WEST", fuelOffset92: 0.02, evPeakPrice: 0.86, evFlatPrice: 0.53, evValleyPrice: 0.27, evServiceFee: 0.38, note: "河西走廊风光新能源基地，昼夜温差大" },
  { id: "qh-all", province: "青海", subName: "全省", label: "青海 · 全省", climateZone: "plateau", gridCode: "CN-NM-WEST", fuelOffset92: -0.02, evPeakPrice: 0.82, evFlatPrice: 0.50, evValleyPrice: 0.25, evServiceFee: 0.45, note: "高海拔绿电占比高，出行注意高反与防晒" },
  { id: "nx-all", province: "宁夏", subName: "全省", label: "宁夏 · 全省", climateZone: "north", gridCode: "CN-NM-WEST", fuelOffset92: -0.07, evPeakPrice: 0.84, evFlatPrice: 0.52, evValleyPrice: 0.26, evServiceFee: 0.36, note: "中宁枸杞7-10月头茬采摘期" },
  { id: "xz-all", province: "西藏", subName: "全省", label: "西藏 · 全区", climateZone: "plateau", gridCode: "CN-SC-BASIN", fuelOffset92: 0.91, evPeakPrice: 0.92, evFlatPrice: 0.58, evValleyPrice: 0.32, evServiceFee: 0.65, note: "高原物流成本高，油价显著高于内地" }
];

export interface EvOperatorTemplate {
  id: string;
  operator: string;
  serviceFeeAdjust: number;
  note: string;
}

export const EV_OPERATORS: EvOperatorTemplate[] = [
  { id: "sgcc", operator: "国网 e 充电", serviceFeeAdjust: -0.05, note: "高速服务区覆盖最全，电费严格按电网峰谷" },
  { id: "teld", operator: "特来电 TELD", serviceFeeAdjust: 0.00, note: "城市商圈/园区快充多，部分场站夜间服务费打折" },
  { id: "starcharge", operator: "星星充电", serviceFeeAdjust: 0.02, note: "支持会员折扣与闲时优惠券" },
  { id: "xiaoju", operator: "小桔充电", serviceFeeAdjust: -0.08, note: "网约车合作场站多，平谷段综合单价常有补贴" },
  { id: "tesla", operator: "特斯拉超级充电", serviceFeeAdjust: 0.35, note: "含占位超时费机制，高峰综合单价通常较高" }
];

export function getRegionById(id: string): SubRegionOption {
  return CHINA_SUB_REGIONS.find((r) => r.id === id) ?? CHINA_SUB_REGIONS[0];
}
