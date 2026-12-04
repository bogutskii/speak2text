const initialRulesState = {
  en: [
    { name: "comma", active: true, symbol: "," },
    { name: "colon", active: true, symbol: ":" },
    { name: "semicolon", active: true, symbol: ";" },
    { name: "exclamation mark", active: true, symbol: "!" },
    { name: "question mark", active: true, symbol: "?" },
    { name: "ellipsis", active: true, symbol: "..." },
    { name: "period", active: true, symbol: "." },
    { name: "hashtag", active: true, symbol: "#" },
    { name: "percent", active: true, symbol: "%" },
    { name: "at sign", active: true, symbol: "@" },
    { name: "dollar sign", active: true, symbol: "$" },
    { name: "opening bracket", active: true, symbol: "(" },
    { name: "closing bracket", active: true, symbol: ")" },
    { name: "opening square bracket", active: true, symbol: "[" },
    { name: "closing square bracket", active: true, symbol: "]" },
    { name: "plus sign", active: true, symbol: "+" },
    { name: "minus sign", active: true, symbol: "-" },
    { name: "asterisk", active: true, symbol: "*" },
    { name: "forward slash", active: true, symbol: "/" },
    { name: "backslash", active: true, symbol: "\\" },
    { name: "equals sign", active: true, symbol: "=" },
    { name: "ampersand", active: true, symbol: "&" },
  ],
  "uk-UA": [
    { name: "кома", active: true, symbol: "," },
    { name: "двокрапка", active: true, symbol: ":" },
    { name: "крапка з комою", active: true, symbol: ";" },
    { name: "знак оклику", active: true, symbol: "!" },
    { name: "знак запитання", active: true, symbol: "?" },
    { name: "три крапки", active: true, symbol: "..." },
    { name: "крапка", active: true, symbol: "." },
    { name: "хештег", active: true, symbol: "#" },
    { name: "відсоток", active: true, symbol: "%" },
    { name: "собачка", active: true, symbol: "@" },
    { name: "знак долара", active: true, symbol: "$" },
    { name: "відкриваюча дужка", active: true, symbol: "(" },
    { name: "закриваюча дужка", active: true, symbol: ")" },
    { name: "відкриваюча квадратна дужка", active: true, symbol: "[" },
    { name: "закриваюча квадратна дужка", active: true, symbol: "]" },
    { name: "знак плюс", active: true, symbol: "+" },
    { name: "знак мінус", active: true, symbol: "-" },
    { name: "зірочка", active: true, symbol: "*" },
    { name: "коса риска", active: true, symbol: "/" },
    { name: "зворотна коса риска", active: true, symbol: "\\" },
    { name: "знак рівності", active: true, symbol: "=" },
    { name: "амперсанд", active: true, symbol: "&" },
  ],
  es: [
    { name: "coma", active: true, symbol: "," },
    { name: "dos puntos", active: true, symbol: ":" },
    { name: "punto y coma", active: true, symbol: ";" },
    { name: "signo de exclamación", active: true, symbol: "!" },
    { name: "signo de interrogación", active: true, symbol: "?" },
    { name: "puntos suspensivos", active: true, symbol: "..." },
    { name: "punto", active: true, symbol: "." },
    { name: "almohadilla", active: true, symbol: "#" },
    { name: "porcentaje", active: true, symbol: "%" },
    { name: "arroba", active: true, symbol: "@" },
    { name: "signo de dólar", active: true, symbol: "$" },
  ],
  fr: [
    { name: "virgule", active: true, symbol: "," },
    { name: "deux-points", active: true, symbol: ":" },
    { name: "point-virgule", active: true, symbol: ";" },
    { name: "point d’exclamation", active: true, symbol: "!" },
    { name: "point d’interrogation", active: true, symbol: "?" },
    { name: "points de suspension", active: true, symbol: "..." },
    { name: "point", active: true, symbol: "." },
    { name: "dièse", active: true, symbol: "#" },
    { name: "pour cent", active: true, symbol: "%" },
    { name: "arobase", active: true, symbol: "@" },
    { name: "signe dollar", active: true, symbol: "$" },
  ],
  de: [
    { name: "Komma", active: true, symbol: "," },
    { name: "Doppelpunkt", active: true, symbol: ":" },
    { name: "Semikolon", active: true, symbol: ";" },
    { name: "Ausrufezeichen", active: true, symbol: "!" },
    { name: "Fragezeichen", active: true, symbol: "?" },
    { name: "Auslassungspunkte", active: true, symbol: "..." },
    { name: "Punkt", active: true, symbol: "." },
    { name: "Hashtag", active: true, symbol: "#" },
    { name: "Prozentzeichen", active: true, symbol: "%" },
    { name: "At-Zeichen", active: true, symbol: "@" },
    { name: "Dollarzeichen", active: true, symbol: "$" },
  ],
  it: [
    { name: "virgola", active: true, symbol: "," },
    { name: "due punti", active: true, symbol: ":" },
    { name: "punto e virgola", active: true, symbol: ";" },
    { name: "punto esclamativo", active: true, symbol: "!" },
    { name: "punto interrogativo", active: true, symbol: "?" },
    { name: "puntini di sospensione", active: true, symbol: "..." },
    { name: "punto", active: true, symbol: "." },
    { name: "cancelletto", active: true, symbol: "#" },
    { name: "percento", active: true, symbol: "%" },
    { name: "chiocciola", active: true, symbol: "@" },
    { name: "simbolo del dollaro", active: true, symbol: "$" },
  ],
  pt: [
    { name: "vírgula", active: true, symbol: "," },
    { name: "dois pontos", active: true, symbol: ":" },
    { name: "ponto e vírgula", active: true, symbol: ";" },
    { name: "ponto de exclamação", active: true, symbol: "!" },
    { name: "ponto de interrogação", active: true, symbol: "?" },
    { name: "reticências", active: true, symbol: "..." },
    { name: "ponto", active: true, symbol: "." },
    { name: "hashtag", active: true, symbol: "#" },
    { name: "porcentagem", active: true, symbol: "%" },
    { name: "arroba", active: true, symbol: "@" },
    { name: "símbolo de dólar", active: true, symbol: "$" },
  ],
  "ru-RU": [
    { name: "запятая", active: true, symbol: "," },
    { name: "двоеточие", active: true, symbol: ":" },
    { name: "точка с запятой", active: true, symbol: ";" },
    { name: "восклицательный знак", active: true, symbol: "!" },
    { name: "вопросительный знак", active: true, symbol: "?" },
    { name: "многоточие", active: true, symbol: "..." },
    { name: "точка", active: true, symbol: "." },
    { name: "хэштег", active: true, symbol: "#" },
    { name: "процент", active: true, symbol: "%" },
    { name: "собачка", active: true, symbol: "@" },
    { name: "знак доллара", active: true, symbol: "$" },
    { name: "открытая скобка", active: true, symbol: "(" },
    { name: "закрытая скобка", active: true, symbol: ")" },
    { name: "открытая квадратная", active: true, symbol: "[" },
    { name: "закрытая квадратная", active: true, symbol: "]" },
    { name: "знак плюс", active: true, symbol: "+" },
    { name: "знак минус", active: true, symbol: "-" },
    { name: "звёздочка", active: true, symbol: "*" },
    { name: "косая черта", active: true, symbol: "/" },
    { name: "обратная косая", active: true, symbol: "\\" },
    { name: "равно", active: true, symbol: "=" },
    { name: "амперсанд", active: true, symbol: "&" },
  ],
  "zh-CN": [
    { name: "逗号", active: true, symbol: "，" },
    { name: "冒号", active: true, symbol: "：" },
    { name: "分号", active: true, symbol: "；" },
    { name: "感叹号", active: true, symbol: "！" },
    { name: "问号", active: true, symbol: "？" },
    { name: "省略号", active: true, symbol: "……" },
    { name: "句号", active: true, symbol: "。" },
    { name: "井号", active: true, symbol: "#" },
    { name: "百分号", active: true, symbol: "%" },
    { name: "圆圈A", active: true, symbol: "@" },
    { name: "美元符号", active: true, symbol: "$" },
  ],
  ja: [
    { name: "読点", active: true, symbol: "、" },
    { name: "コロン", active: true, symbol: ":" },
    { name: "セミコロン", active: true, symbol: ";" },
    { name: "感嘆符", active: true, symbol: "！" },
    { name: "疑問符", active: true, symbol: "？" },
    { name: "省略符号", active: true, symbol: "..." },
    { name: "句点", active: true, symbol: "。" },
    { name: "ハッシュタグ", active: true, symbol: "#" },
    { name: "パーセント", active: true, symbol: "%" },
    { name: "アットマーク", active: true, symbol: "@" },
    { name: "ドル記号", active: true, symbol: "$" },
  ],
  ko: [
    { name: "쉼표", active: true, symbol: "," },
    { name: "쌍점", active: true, symbol: ":" },
    { name: "세미콜론", active: true, symbol: ";" },
    { name: "느낌표", active: true, symbol: "!" },
    { name: "물음표", active: true, symbol: "?" },
    { name: "줄임표", active: true, symbol: "..." },
    { name: "마침표", active: true, symbol: "." },
    { name: "해시태그", active: true, symbol: "#" },
    { name: "퍼센트 기호", active: true, symbol: "%" },
    { name: "골뱅이", active: true, symbol: "@" },
    { name: "달러 기호", active: true, symbol: "$" },
  ],
};

const rulesReducer = (state = initialRulesState, action) => {
  switch (action.type) {
    case "TOGGLE_RULE":
      if (action.payload.params === true || action.payload.params === false) {
        return {
          ...state,
          [action.payload.language]: state[action.payload.language].map(
            (rule) =>
              rule.name === action.payload.ruleName
                ? { ...rule, active: action.payload.params }
                : rule
          ),
        };
      }
      return {
        ...state,
        [action.payload.language]: state[action.payload.language].map((rule) =>
          rule.name === action.payload.ruleName
            ? { ...rule, active: !rule.active }
            : rule
        ),
      };
    case "SET_ALL_RULES":
      return {
        ...state,
        [action.payload.language]: (state[action.payload.language] || []).map(
          (rule) => ({ ...rule, active: action.payload.active })
        ),
      };
    case "ADD_RULES": {
      const languageRules = state[action.payload.language] || [];
      const ruleExists = languageRules.some(
        (rule) =>
          rule.name.toLowerCase() === action.payload.rule.name.toLowerCase()
      );

      if (ruleExists) {
        return state;
      }

      return {
        ...state,
        [action.payload.language]: [...languageRules, action.payload.rule],
      };
    }
    default:
      return state;
  }
};
export default rulesReducer;
