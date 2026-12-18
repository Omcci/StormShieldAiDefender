// Configured dayjs instance (French locale and relative time). Import dayjs
// from here rather than from "dayjs" so the configuration always applies.
import dayjs from "dayjs";
import "dayjs/locale/fr";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);
dayjs.locale("fr");

export default dayjs;
