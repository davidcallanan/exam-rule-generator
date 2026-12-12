import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { ExamDetails, ResolvedExam } from "@/lib/exam";

const ACCENT = "#1e3a5f";
const MUTED = "#5b6472";
const RULE_LINE = "#d5dae1";

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 64,
    paddingHorizontal: 56,
    fontFamily: "Helvetica",
    fontSize: 10.5,
    color: "#1f2328",
  },
  institution: {
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: MUTED,
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  title: {
    fontFamily: "Helvetica-Bold",
    fontSize: 22,
    lineHeight: 1.2,
    color: ACCENT,
    flexShrink: 1,
  },
  courseCode: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: ACCENT,
    borderWidth: 1,
    borderColor: ACCENT,
    borderRadius: 3,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginLeft: 12,
  },
  headerRule: {
    height: 3,
    backgroundColor: ACCENT,
    marginTop: 10,
    marginBottom: 14,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "#f3f5f8",
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  infoItem: {
    width: "33.33%",
    paddingVertical: 4,
    paddingRight: 8,
  },
  infoLabel: {
    lineHeight: "12pt",
    fontSize: 7.5,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: MUTED,
  },
  infoValue: {
    lineHeight: "15pt",
    fontFamily: "Helvetica-Bold",
    fontSize: 10.5,
  },
  description: {
    lineHeight: "15pt",
    marginBottom: 6,
  },
  section: {
    marginTop: 14,
  },
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    color: ACCENT,
    paddingBottom: 4,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: RULE_LINE,
  },
  rule: {
    flexDirection: "row",
    marginBottom: 5,
  },
  ruleNumber: {
    lineHeight: "15pt",
    width: 24,
    fontFamily: "Helvetica-Bold",
    color: ACCENT,
  },
  ruleText: {
    lineHeight: "15pt",
    flex: 1,
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 56,
    right: 56,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: MUTED,
    borderTopWidth: 1,
    borderTopColor: RULE_LINE,
    paddingTop: 6,
  },
});

const INFO_FIELDS: { key: keyof ExamDetails; label: string }[] = [
  { key: "date", label: "Date" },
  { key: "startTime", label: "Start time" },
  { key: "duration", label: "Duration" },
  { key: "location", label: "Location" },
  { key: "examiner", label: "Examiner" },
];

function formatDate(value: string): string {
  // <input type="date"> sends YYYY-MM-DD; show it in a readable form.
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function RuleList({
  title,
  rules,
  startAt,
}: {
  title: string;
  rules: string[];
  startAt: number;
}) {
  return (
    <View style={styles.section}>
      {/* Keep a heading with at least its first rule on the same page. */}
      <View wrap={false}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <RuleItem number={startAt} text={rules[0]} />
      </View>
      {rules.slice(1).map((rule, i) => (
        <RuleItem key={i} number={startAt + i + 1} text={rule} />
      ))}
    </View>
  );
}

function RuleItem({ number, text }: { number: number; text: string }) {
  return (
    <View style={styles.rule} wrap={false}>
      <Text style={styles.ruleNumber}>{number}.</Text>
      <Text style={styles.ruleText}>{text}</Text>
    </View>
  );
}

export function ExamRulesDocument({ exam }: { exam: ResolvedExam }) {
  const { details } = exam;
  const title = details.title || "Exam rules";
  const info = INFO_FIELDS.filter(({ key }) => details[key]).map(
    ({ key, label }) => ({
      label,
      value: key === "date" ? formatDate(details[key]) : details[key],
    }),
  );

  const lists = [...exam.sections];
  if (exam.customRules.length > 0) {
    lists.push({ title: "Additional rules", rules: exam.customRules });
  }
  let counter = 1;

  return (
    <Document title={details.title ? `${details.title} – Exam rules` : title} creator="Exam Rule Generator">
      <Page size="A4" style={styles.page}>
        {details.institution ? (
          <Text style={styles.institution}>{details.institution}</Text>
        ) : null}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {details.courseCode ? (
            <Text style={styles.courseCode}>{details.courseCode}</Text>
          ) : null}
        </View>
        <View style={styles.headerRule} />

        {info.length > 0 ? (
          <View style={styles.infoGrid}>
            {info.map(({ label, value }) => (
              <View key={label} style={styles.infoItem}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {details.description
          ? details.description
              .split(/\n\s*\n/)
              .map((para, i) => (
                <Text key={i} style={styles.description}>
                  {para}
                </Text>
              ))
          : null}

        {lists.map((list) => {
          const startAt = counter;
          counter += list.rules.length;
          return (
            <RuleList
              key={list.title}
              title={list.title}
              rules={list.rules}
              startAt={startAt}
            />
          );
        })}

        <View style={styles.footer} fixed>
          <Text>
            {title}
            {details.courseCode ? ` · ${details.courseCode}` : ""}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}

export function renderExamPdf(exam: ResolvedExam): Promise<Buffer> {
  return renderToBuffer(<ExamRulesDocument exam={exam} />);
}
