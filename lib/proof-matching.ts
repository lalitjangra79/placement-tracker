import { MAX_REQUIREMENTS, type Evidence, type RequirementMatch } from "./proof-types";

const skillAliases: Record<string, string[]> = {
  TypeScript: ["typescript", ".ts", ".tsx"], JavaScript: ["javascript", "ecmascript", ".js", ".mjs", ".jsx"],
  React: ["react", "reactjs", "react.js"], "React Native": ["react native", "react-native"],
  "Next.js": ["next.js", "nextjs", "next.config", "next/image", "next/link", "next/navigation", "next/server"], Vue: ["vue", "vuejs", "vue.js", ".vue"],
  Angular: ["angular", "angularjs", "@angular"], Svelte: ["svelte", "sveltekit"],
  HTML: ["html", "html5", ".html"], CSS: ["css", "css3", "scss", ".css"], Tailwind: ["tailwind", "tailwindcss"],
  Python: ["python", ".py"], Django: ["django"], Flask: ["flask"], FastAPI: ["fastapi"],
  Java: ["java", ".java"], "Spring Boot": ["spring boot", "spring-boot"], Kotlin: ["kotlin", ".kt"],
  Swift: ["swift", "swiftui"], Go: ["golang", "go.mod", ".go"], Rust: ["rust", "cargo.toml", ".rs"],
  Ruby: ["ruby", "gemfile", ".rb"], Rails: ["rails", "ruby on rails"], PHP: ["php", ".php"],
  Laravel: ["laravel"], "C++": ["c++", "cpp", ".cpp"], "C#": ["c#", "csharp", ".cs"],
  ".NET": [".net", "dotnet", ".csproj"], "Node.js": ["node.js", "nodejs", "node js"],
  Express: ["express", "express.js", "expressjs"], NestJS: ["nestjs", "nest.js"],
  SQL: ["sql", ".sql"], PostgreSQL: ["postgresql", "postgres", "psycopg"], MySQL: ["mysql", "mariadb"],
  SQLite: ["sqlite"], MongoDB: ["mongodb", "mongoose"], Redis: ["redis"], Firebase: ["firebase", "firestore"],
  Docker: ["docker", "dockerfile", "docker-compose", "compose.yaml"], Kubernetes: ["kubernetes", "k8s", "kubectl"],
  AWS: ["aws", "amazon web services", "boto3"], Azure: ["azure"], GCP: ["gcp", "google cloud"],
  Terraform: ["terraform", ".tf"], Linux: ["linux"], Git: ["git", "git version control"],
  "CI/CD": ["ci/cd", "github actions", ".github/workflows", "gitlab ci", "continuous integration", "continuous delivery", "jenkins"],
  "REST APIs": ["rest api", "rest apis", "restful", "openapi", "swagger"], GraphQL: ["graphql", ".graphql"],
  "Automated testing": ["automated testing", "unit tests", "unit testing", "integration tests", "integration testing", "e2e", "jest", "vitest", "pytest", "playwright", "cypress", ".test.", ".spec."],
  Accessibility: ["accessibility", "wcag", "a11y", "axe-core"], Authentication: ["authentication", "oauth", "openid connect", "jwt"],
  "Machine learning": ["machine learning", "scikit-learn", "sklearn"], PyTorch: ["pytorch", "torch"], TensorFlow: ["tensorflow"],
  Pandas: ["pandas"], Spark: ["apache spark", "pyspark"], Kafka: ["kafka"], Elasticsearch: ["elasticsearch"],
  Security: ["security", "secure coding", "threat modeling"], Observability: ["observability", "opentelemetry", "prometheus", "grafana"],
  WebSockets: ["websocket", "websockets", "socket.io"], Webhooks: ["webhook", "webhooks"],
  Caching: ["caching", "cache invalidation", "memoization"], Microservices: ["microservices", "microservice"],
  "Responsive design": ["responsive design", "responsive layout", "media queries", "@media"],
  "Data pipelines": ["data pipelines", "data pipeline", "etl", "airflow", "dagster"],
  "Data visualization": ["data visualization", "d3.js", "d3", "matplotlib", "plotly"],
  Figma: ["figma"], Storybook: ["storybook", ".storybook"], "Design systems": ["design system", "design systems"],
  Vite: ["vite", "vite.config"], Webpack: ["webpack", "webpack.config"], Vercel: ["vercel"],
  Prisma: ["prisma", ".prisma"], Supabase: ["supabase"], RabbitMQ: ["rabbitmq"],
};

function aliasPattern(alias: string) {
  const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefix = alias.startsWith(".") ? "" : "(?<![a-z0-9])";
  const suffix = alias.endsWith(".") ? "" : "(?![a-z0-9])";
  return new RegExp(`${prefix}${escaped}${suffix}`, "i");
}

const skillPatterns = Object.entries(skillAliases).map(([name, aliases]) => ({
  name,
  patterns: aliases.map((alias) => ({ pattern: aliasPattern(alias), fileOnly: alias.startsWith(".") && alias !== ".net" })),
}));
const goRequirement = /\bGo\b(?=\s*(?:[,./;)]|$|and\s|or\s|programming|development|experience))/;
const preferredHeading = /^(?:(?:nice|good|bonus)[ -]to[ -]have(?:s)?|bonus(?: points)?|(?:preferred|desirable|additional|optional) (?:requirements|qualifications|skills|experience)|preferred|what makes you stand out)\s*:?$/i;
const requiredHeading = /^(?:(?:minimum|basic|required|core|essential|technical|job|role|key|your) )?(?:requirements|qualifications|responsibilities|skills|experience|must[ -]haves?)\s*:?$|^(?:what (?:you(?:['’]ll| will) (?:do|need|bring)(?: to the team)?|we(?:['’]re| are) looking for)|about you|who you are|your background)\s*:?$/i;
const unrelatedHeading = /^(?:about (?:us|the company|the team|the role|the job)|benefits(?: and perks)?|perks|compensation|salary|what (?:we offer|you get)|how to apply|equal opportunity|our (?:culture|mission|values))\s*:?$/i;
const qualification = /\b(?:experience|proficien(?:t|cy)|familiar(?:ity)?|knowledge|expertise|degree|certification|ability|skills?|years?|must|required|preferred|strong|understanding|build|develop|design|maintain|implement|deploy|write|lead|collaborat\w*)\b/i;
const manualReview = /\b(?:\d+\+?\s*(?:years?|yrs?|months?)|bachelor|master(?:['’]s)?|phd|degree|certifi(?:ed|cation)|work authorization|clearance|communication skills|stakeholder|leadership|mentoring|mentor(?:ed|ing)?|professional experience|commercial experience|production experience|expert(?:-level|ise)|profici(?:ent|ency)|at scale|performance|responsive|cross-functional)\b/i;

function skillsIn(text: string, isRequirement = false, files: string[] = []) {
  let names = skillPatterns.filter(({ patterns }) => patterns.some(({ pattern, fileOnly }) =>
    fileOnly ? files.some((file) => pattern.test(file)) : pattern.test(text),
  )).map(({ name }) => name);
  if ((isRequirement ? goRequirement.test(text) : /(?:^|\n)Go(?:\n|$)/.test(text)) && !names.includes("Go")) names.push("Go");
  if (names.includes("React Native") && !/\breact\b(?![ -]native)/i.test(text)) names = names.filter((name) => name !== "React");
  return names;
}

function splitJobText(text: string) {
  return text.split(/\r?\n|\s+[•●▪]\s*/).flatMap((raw) => {
    const marker = /^(?:[-*•●▪]\s*|\d+[.)]\s+)/;
    const line = raw.trim();
    const bulleted = marker.test(line);
    const item = line.replace(marker, "").trim();
    return (item.length > 240 ? item.split(/(?<=[.!?])\s+(?=[A-Z])/) : [item])
      .filter(Boolean).map((value) => ({ value, bulleted }));
  });
}

export function extractRequirements(text: string) {
  const lines = splitJobText(text);
  const hasSections = lines.some(({ value }) => requiredHeading.test(value));
  const distinct = new Map<string, { requirement: string; priority: RequirementMatch["priority"] }>();
  let section: RequirementMatch["priority"] | "ignore" | null = null;

  for (const { value: line, bulleted } of lines) {
    if (preferredHeading.test(line)) { section = "preferred"; continue; }
    if (requiredHeading.test(line)) { section = "required"; continue; }
    if (unrelatedHeading.test(line)) { section = "ignore"; continue; }
    if (section === "ignore" || (hasSections && !section)) continue;
    if (!section && !bulleted && !qualification.test(line) && !skillsIn(line, true).length) continue;
    const requirement = line.slice(0, 420);
    const key = requirement.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim();
    const priority = section === "preferred" || /\b(?:preferred|nice to have|a plus)\b/i.test(line) ? "preferred" : "required";
    if (key && (!distinct.has(key) || priority === "required")) distinct.set(key, { requirement, priority });
  }

  return [...distinct.values()];
}

export function matchRequirements(requirements: ReturnType<typeof extractRequirements>, evidence: Evidence[]): RequirementMatch[] {
  const index = evidence.map((item) => ({ item, skills: new Set(skillsIn(item.text, false, item.files)) }));

  return requirements.slice(0, MAX_REQUIREMENTS).map(({ requirement, priority }) => {
    const skills = skillsIn(requirement, true);
    const candidates = index.map(({ item, skills: present }) => ({
      item,
      skills: skills.filter((skill) => present.has(skill)),
    })).filter((candidate) => candidate.skills.length);

    const chosen: typeof candidates = [];
    const covered = new Set<string>();
    while (chosen.length < 3 && candidates.length) {
      const score = (candidate: (typeof candidates)[number]) =>
        candidate.skills.filter((skill) => !covered.has(skill)).length * 3 + Number(candidate.item.kind === "commit");
      candidates.sort((a, b) => score(b) - score(a));
      const candidate = candidates.shift()!;
      if (chosen.length && candidate.skills.every((skill) => covered.has(skill))) break;
      candidate.skills.forEach((skill) => covered.add(skill));
      chosen.push(candidate);
    }

    const missing = skills.filter((skill) => !covered.has(skill));
    if (manualReview.test(requirement)) missing.push("Experience or qualification to discuss");
    const status = !chosen.length ? "gap" : missing.length ? "partial" : "matched";
    return {
      requirement, priority, status, missing,
      evidence: chosen.map(({ item, skills }) => ({
        kind: item.kind, title: item.title, repository: item.repository, url: item.url, skills,
      })),
    };
  });
}
