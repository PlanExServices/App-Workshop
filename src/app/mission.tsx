import { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BigButton } from '@/components/BigButton';
import { Bit } from '@/components/Bit';
import { Card } from '@/components/Card';
import { ChoiceCard } from '@/components/ChoiceCard';
import { Pill } from '@/components/Pill';
import { ProgressBar } from '@/components/ProgressBar';
import { ScreenBg } from '@/components/ScreenBg';
import { SketchCanvas } from '@/components/Sketch';
import { TopBar } from '@/components/TopBar';
import {
  CUSTOM_PLACEHOLDERS,
  DETAIL_QUESTIONS,
  DOES_CHIPS,
  MONEY_OPTIONS,
  PITCH_ASK_CHIPS,
  PITCH_BEST_CHIPS,
  SO_CHIPS,
  STEPS,
  TEST_SUCCESS_CHIPS,
  TEST_TASK_CHIPS,
  TEST_TESTER_CHIPS,
  TEST_WATCH_CHIPS,
  TIME_OPTIONS,
  WHEN_CHIPS,
  optionLabel,
} from '@/lib/domain';
import { isCompleteAnswers, makeBlueprintRecord } from '@/lib/domain/blueprint';
import { hasSketchContent } from '@/lib/domain/sketch';
import { suggestNames } from '@/lib/domain/names';
import { normalizeKidTextLive } from '@/lib/domain/sanitize';
import { saveBlueprint } from '@/lib/storage';
import { C, chunky, chunkyShadowSmall } from '@/lib/theme';
import type {
  LabeledPick,
  SentenceSlots,
  SingleAnswer,
  SketchData,
  StepDef,
  TestData,
} from '@/lib/domain/types';

type Draft = {
  problem?: SingleAnswer;
  who?: SingleAnswer;
  idea?: SentenceSlots;
  memory?: SingleAnswer;
  where?: SingleAnswer;
  share?: SingleAnswer;
  budget?: { money: LabeledPick | null; time: LabeledPick | null };
  name?: string;
  sketch: SketchData;
  pitch: { bestPart: LabeledPick | null; ask: LabeledPick | null };
  test: TestData;
};

const EMPTY_DRAFT: Draft = {
  budget: { money: null, time: null },
  sketch: { strokes: [], stamps: [] },
  pitch: { bestPart: null, ask: null },
  test: { tester: null, task: null, watch: null, success: null },
};

function inputStyle() {
  return {
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: C.ink,
    padding: 12,
    fontSize: 17,
    fontWeight: '700',
    color: C.ink,
    minHeight: 52,
  } as const;
}

/** The originality micro-question shown after the kid answers a step. */
function DetailCard({
  stepId,
  value,
  onChange,
}: {
  stepId: 'problem' | 'who' | 'idea' | 'where' | 'share';
  value?: string;
  onChange: (t: string) => void;
}) {
  const dq = DETAIL_QUESTIONS[stepId];
  if (!dq) return null;
  const filled = (value ?? '').trim().length >= 3;
  return (
    <Card style={{ padding: 14 }}>
      <Text style={{ fontSize: 15, fontWeight: '900', color: C.ink, lineHeight: 21 }}>{dq.question}</Text>
      {dq.required ? (
        <Text style={{ fontSize: 12, color: C.pinkDeep, fontWeight: '800', marginTop: 2 }}>
          Required — every real inventor writes this down! ✍️
        </Text>
      ) : (
        <Text style={{ fontSize: 12, color: C.muted, fontWeight: '700', marginTop: 2 }}>
          Optional — but this is what makes it YOURS ✨
        </Text>
      )}
      <View style={{ marginTop: 8 }}>
        <TextInput
          accessibilityLabel={`${stepId} detail answer`}
          placeholder={dq.placeholder}
          placeholderTextColor={C.muted}
          value={value ?? ''}
          onChangeText={(t) => onChange(normalizeKidTextLive(t, 90))}
          style={inputStyle()}
          maxLength={90}
        />
      </View>
      {filled ? (
        <Text style={{ fontSize: 14, fontWeight: '900', color: '#0B7A55', marginTop: 8 }}>{dq.praise}</Text>
      ) : null}
    </Card>
  );
}

function SingleStep({
  step,
  value,
  onChange,
}: {
  step: StepDef;
  value?: SingleAnswer;
  onChange: (next: SingleAnswer) => void;
}) {
  const options = step.options ?? [];
  const customTyped = value?.optionId === 'custom' ? value.customText ?? '' : '';
  const pickedId = value?.optionId && value.optionId !== 'custom' ? value.optionId : null;
  const answered = Boolean((value?.optionId === 'custom' && value.customText) || pickedId);
  const dq = DETAIL_QUESTIONS[step.id as 'problem' | 'who' | 'idea' | 'where' | 'share'];

  return (
    <View style={{ gap: 12 }}>
      <Card style={{ padding: 14, borderColor: C.pink, borderWidth: 4 }}>
        <Text style={{ fontSize: 13, fontWeight: '900', color: C.pinkDeep, letterSpacing: 1 }}>
          ✏️ MY OWN ANSWER — BIT LOVES ORIGINAL IDEAS!
        </Text>
        <View style={{ marginTop: 8 }}>
          <TextInput
            accessibilityLabel={`My own ${step.id} answer`}
            placeholder={CUSTOM_PLACEHOLDERS[step.id] ?? 'Type your own answer! ✏️'}
            placeholderTextColor={C.muted}
            value={customTyped}
            onChangeText={(t) =>
              onChange({ optionId: 'custom', customText: normalizeKidTextLive(t, 80), detail: value?.detail })
            }
            style={inputStyle()}
            maxLength={80}
          />
        </View>
        {customTyped.trim().length >= 3 ? (
          <Text style={{ fontSize: 14, fontWeight: '900', color: '#0B7A55', marginTop: 8 }}>
            🤯 NOW that's original — 10 out of 10, inventor!
          </Text>
        ) : (
          <Text style={{ fontSize: 12, color: C.muted, fontWeight: '700', marginTop: 6 }}>
            Original answers go straight into your Official Script ✨
          </Text>
        )}
      </Card>

      <Text style={{ color: C.white, fontWeight: '900', fontSize: 13, letterSpacing: 1, textAlign: 'center' }}>
        …OR TAP A QUICK PICK — THEN MAKE IT YOURS ⬇️
      </Text>

      {options.map((o) => (
        <ChoiceCard
          key={o.id}
          emoji={o.emoji}
          label={o.label}
          hint={o.hint}
          selected={pickedId === o.id}
          onPress={() => onChange({ optionId: o.id, detail: value?.detail })}
        />
      ))}

      {answered && dq ? (
        <DetailCard stepId={step.id as 'problem' | 'who' | 'idea' | 'where' | 'share'} value={value?.detail} onChange={(t) => onChange({ ...(value as SingleAnswer), detail: t })} />
      ) : null}
    </View>
  );
}

function SentenceStep({
  value,
  onChange,
}: {
  value?: SentenceSlots;
  onChange: (next: SentenceSlots) => void;
}) {
  const v = value ?? { when: '', does: '', so: '' };
  const blank = '______';
  const complete = Boolean(v.when && v.does && v.so);
  const slots: { key: keyof SentenceSlots; title: string; chips: string[]; placeholder: string }[] = [
    { key: 'when', title: 'WHEN SOMEONE…', chips: WHEN_CHIPS, placeholder: '…happens' },
    { key: 'does', title: 'MY APP…', chips: DOES_CHIPS, placeholder: '…does its magic' },
    { key: 'so', title: 'SO THAT…', chips: SO_CHIPS, placeholder: '…things get better' },
  ];
  return (
    <View style={{ gap: 14 }}>
      <Card style={{ padding: 14 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink, lineHeight: 26 }}>
          When someone {v.when || blank},{"\n"}my app {v.does || blank},{"\n"}so that {v.so || blank}.
        </Text>
      </Card>
      {slots.map((slot) => (
        <View key={slot.key}>
          <Text style={{ color: C.white, fontWeight: '900', fontSize: 14, letterSpacing: 1, marginBottom: 8 }}>
            {slot.title}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {slot.chips.map((chip) => (
              <Pill
                key={chip}
                label={chip}
                selected={v[slot.key] === chip}
                onPress={() => onChange({ ...v, [slot.key]: chip })}
              />
            ))}
          </View>
          <TextInput
            accessibilityLabel={`Or type your own words for ${slot.title}`}
            placeholder={`or write your own ✏️  ${slot.placeholder}`}
            placeholderTextColor={C.muted}
            value={v[slot.key]}
            onChangeText={(t) => onChange({ ...v, [slot.key]: normalizeKidTextLive(t, 60) })}
            style={[inputStyle(), { backgroundColor: 'rgba(255,255,255,0.92)', marginTop: 8, color: C.ink }]}
            maxLength={60}
          />
        </View>
      ))}
      {complete ? (
        <DetailCard stepId="idea" value={v.detail} onChange={(t) => onChange({ ...v, detail: t })} />
      ) : (
        <Text style={{ color: C.white, fontWeight: '800', fontSize: 13, textAlign: 'center' }}>
          Finish all 3 blanks to unlock a spark question 🔥
        </Text>
      )}
    </View>
  );
}

function BudgetStep({
  money,
  time,
  onMoney,
  onTime,
  customMoney,
  onCustomMoney,
}: {
  money: LabeledPick | null;
  time: LabeledPick | null;
  onMoney: (pick: LabeledPick | null) => void;
  onTime: (pick: LabeledPick | null) => void;
  customMoney: string;
  onCustomMoney: (t: string) => void;
}) {
  const ownSelected = money?.optionId === 'own';
  return (
    <View style={{ gap: 14 }}>
      <Card style={{ padding: 14 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>💰 Pick your money plan</Text>
        <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>
          Store prices change — a grown-up can check the real ones!
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {MONEY_OPTIONS.map((o) => (
            <Pill
              key={o.id}
              label={o.label}
              emoji={o.emoji}
              selected={money?.optionId === o.id}
              onPress={() =>
                onMoney(
                  o.id === 'own' ? { optionId: 'own', label: customMoney || 'My own amount' } : { optionId: o.id, label: o.label }
                )
              }
            />
          ))}
        </View>
        {ownSelected ? (
          <TextInput
            accessibilityLabel="Type your own money amount or plan"
            placeholder="e.g. $10 of birthday money, or free tools"
            placeholderTextColor={C.muted}
            value={customMoney}
            onChangeText={(t) => {
              const clean = normalizeKidTextLive(t, 60);
              onCustomMoney(clean);
              if (money?.optionId === 'own') onMoney({ optionId: 'own', label: clean || 'My own amount' });
            }}
            style={[inputStyle(), { marginTop: 10 }]}
            maxLength={60}
          />
        ) : null}
      </Card>

      <Card style={{ padding: 14 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>⏰ Pick your time plan</Text>
        <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>
          Great inventions grow little by little!
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {TIME_OPTIONS.map((o) => (
            <Pill
              key={o.id}
              label={o.label}
              emoji={o.emoji}
              selected={time?.optionId === o.id}
              onPress={() => onTime({ optionId: o.id, label: o.label })}
            />
          ))}
        </View>
      </Card>
    </View>
  );
}

function NameStep({
  problemOptionId,
  nameSeed,
  onShuffle,
  name,
  onName,
}: {
  problemOptionId: string;
  nameSeed: number;
  onShuffle: () => void;
  name?: string;
  onName: (n: string) => void;
}) {
  const suggestions = useMemo(() => suggestNames(problemOptionId, nameSeed), [problemOptionId, nameSeed]);
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: C.white, fontWeight: '900', fontSize: 14, letterSpacing: 1 }}>
        BIT'S IDEAS — TAP TO PICK
      </Text>
      {suggestions.map((s) => (
        <ChoiceCard key={s} emoji="🏷️" label={s} selected={name === s} onPress={() => onName(s)} />
      ))}
      <View
        style={[{ backgroundColor: C.card, borderRadius: 18, padding: 10, alignItems: 'center' }, chunky, chunkyShadowSmall]}
      >
        <Pill label="🔀 More ideas" onPress={onShuffle} selected={false} />
      </View>
      <Text style={{ color: C.white, fontWeight: '900', fontSize: 14, letterSpacing: 1, marginTop: 4 }}>
        OR INVENT YOUR OWN
      </Text>
      <TextInput
        accessibilityLabel="Type your own app name"
        placeholder="My app is called…"
        placeholderTextColor={C.muted}
        value={name && !suggestions.includes(name) ? name : ''}
        onChangeText={(t) => onName(normalizeKidTextLive(t, 30))}
        style={[inputStyle(), { backgroundColor: 'rgba(255,255,255,0.92)', color: C.ink }]}
        maxLength={30}
      />
    </View>
  );
}

function SketchStep({
  value,
  onChange,
  appName,
}: {
  value: SketchData;
  onChange: (next: SketchData) => void;
  appName: string;
}) {
  return (
    <View style={{ gap: 12 }}>
      <SketchCanvas value={value} onChange={onChange} appName={appName || 'My App'} />
      <View style={{ alignItems: 'center' }}>
        <Pill
          label={value.skipped ? '✅ Skipping for now' : 'Skip drawing for now'}
          selected={Boolean(value.skipped)}
          onPress={() => onChange({ ...value, skipped: !value.skipped })}
        />
      </View>
      {value.skipped ? (
        <Text style={{ color: C.white, fontWeight: '700', textAlign: 'center', fontSize: 13 }}>
          No problem — great inventors sketch on paper too! 📝
        </Text>
      ) : null}
    </View>
  );
}

function pickGroup(
  title: string,
  options: { id: string; label: string; emoji: string }[],
  value: LabeledPick | null,
  onPick: (p: LabeledPick) => void
) {
  return (
    <View>
      <Text style={{ color: C.white, fontWeight: '900', fontSize: 14, marginBottom: 8 }}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => (
          <Pill
            key={o.id}
            label={o.label}
            emoji={o.emoji}
            selected={value?.optionId === o.id}
            onPress={() => onPick({ optionId: o.id, label: o.label })}
          />
        ))}
      </View>
    </View>
  );
}

function PitchStep({ draft, onChange }: { draft: Draft; onChange: (pitch: Draft['pitch']) => void }) {
  const hero =
    draft.who?.optionId === 'custom'
      ? draft.who.customText || 'someone awesome'
      : optionLabel('who', draft.who?.optionId ?? '') || 'my heroes';
  const problem =
    draft.problem?.optionId === 'custom'
      ? draft.problem.customText || 'a problem I found'
      : optionLabel('problem', draft.problem?.optionId ?? '') || 'a problem worth fixing';
  const lower = (s: string) => (s.length > 0 ? s[0].toLowerCase() + s.slice(1) : s);
  const best = draft.pitch.bestPart;
  const ask = draft.pitch.ask;
  const preview = `My app is ${draft.name || '______'}. It helps ${lower(hero)} with a big problem: ${lower(problem)}. The best part? ${best?.label || '______'}! To make it real, I need ${ask?.label || '______'}. Want to hear more?`;

  return (
    <View style={{ gap: 14 }}>
      <Card style={{ padding: 14 }}>
        <Text style={{ fontSize: 12, fontWeight: '900', color: C.muted, letterSpacing: 1 }}>
          🎤 YOUR 30-SECOND PITCH (LIVE!)
        </Text>
        <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink, lineHeight: 24, marginTop: 6, fontStyle: 'italic' }}>
          {preview}
        </Text>
      </Card>

      {pickGroup('⭐ THE BEST PART IS…', PITCH_BEST_CHIPS, best, (p) => onChange({ ...draft.pitch, bestPart: p }))}
      {pickGroup('🙏 TO MAKE IT REAL, I NEED…', PITCH_ASK_CHIPS, ask, (p) => onChange({ ...draft.pitch, ask: p }))}

      <Text style={{ color: C.white, fontWeight: '700', fontSize: 13 }}>
        💡 Tip: read it out loud when you finish — you will sound AMAZING!
      </Text>
    </View>
  );
}

function TestStep({ draft, onChange }: { draft: Draft; onChange: (test: TestData) => void }) {
  return (
    <View style={{ gap: 14 }}>
      {pickGroup('🙋 MY TESTER WILL BE…', TEST_TESTER_CHIPS, draft.test.tester, (p) => onChange({ ...draft.test, tester: p }))}
      {pickGroup('🎯 THEY WILL…', TEST_TASK_CHIPS, draft.test.task, (p) => onChange({ ...draft.test, task: p }))}
      {pickGroup('👀 I WILL WATCH FOR…', TEST_WATCH_CHIPS, draft.test.watch, (p) => onChange({ ...draft.test, watch: p }))}
      {pickGroup('🏆 IT WORKED IF…', TEST_SUCCESS_CHIPS, draft.test.success, (p) => onChange({ ...draft.test, success: p }))}
      <Text style={{ color: C.white, fontWeight: '700', fontSize: 13 }}>
        🧪 Scientists write plans — and so do app designers!
      </Text>
    </View>
  );
}

export default function Mission() {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [nameSeed, setNameSeed] = useState(() => Date.now());
  const [customMoney, setCustomMoney] = useState('');
  const [saving, setSaving] = useState(false);

  const step = STEPS[idx];
  const total = STEPS.length;

  /** Trim the live-typing whitespace (trailing space etc.) before saving. */
  const finalizeDraft = (d: Draft): Draft => {
    const t = (s?: string): string | undefined => (s ? s.trim() : s);
    const single = (a?: SingleAnswer): SingleAnswer | undefined =>
      a ? { ...a, customText: t(a.customText), detail: t(a.detail) } : a;
    return {
      ...d,
      problem: single(d.problem),
      who: single(d.who),
      idea: d.idea
        ? { ...d.idea, when: t(d.idea.when) ?? '', does: t(d.idea.does) ?? '', so: t(d.idea.so) ?? '', detail: t(d.idea.detail) }
        : d.idea,
      memory: single(d.memory),
      where: single(d.where),
      share: single(d.share),
      name: t(d.name) ?? '',
    };
  };

  const stepValid = (): boolean => {
    // A value counts only if it has at least one non-space character —
    // whitespace-only answers must never unlock Next (they'd fail at Finish).
    const nonEmpty = (s?: string): boolean => Boolean(s && s.trim().length > 0);
    switch (step.id) {
      case 'problem':
      case 'who': {
        const v = draft[step.id];
        if (!v?.optionId) return false;
        const answered = v.optionId !== 'custom' || nonEmpty(v.customText);
        if (!answered) return false;
        const dq = DETAIL_QUESTIONS[step.id];
        if (dq?.required) return Boolean(v.detail && v.detail.trim().length >= 2);
        return true;
      }
      case 'idea':
        return nonEmpty(draft.idea?.when) && nonEmpty(draft.idea?.does) && nonEmpty(draft.idea?.so);
      case 'memory':
      case 'where':
      case 'share': {
        const v = draft[step.id];
        if (!v?.optionId) return false;
        return v.optionId !== 'custom' || nonEmpty(v.customText);
      }
      case 'budget':
        return Boolean(draft.budget?.money && draft.budget?.time);
      case 'name':
        return nonEmpty(draft.name);
      case 'sketch':
        return hasSketchContent(draft.sketch) || Boolean(draft.sketch?.skipped);
      case 'pitch':
        return Boolean(draft.pitch.bestPart && draft.pitch.ask);
      case 'test':
        return Boolean(draft.test.tester && draft.test.task && draft.test.watch && draft.test.success);
      default:
        return false;
    }
  };

  const valid = stepValid();

  const finish = async (): Promise<void> => {
    if (!valid || saving) return;
    const final = finalizeDraft(draft);
    if (!isCompleteAnswers(final)) return;
    setSaving(true);
    const rec = makeBlueprintRecord(final);
    try {
      await saveBlueprint(rec);
    } catch {
      /* storage falls back to memory — preview mode banner explains */
    }
    router.replace({ pathname: '/blueprint', params: { id: rec.id, fresh: '1' } });
  };

  const next = (): void => {
    if (idx === total - 1) {
      void finish();
    } else {
      setIdx(idx + 1);
    }
  };

  const hintFor = (): string => {
    switch (step.kind) {
      case 'single': {
        const v = draft[step.id as 'problem' | 'who'];
        const dq = DETAIL_QUESTIONS[step.id as 'problem' | 'who'];
        if (v?.optionId && dq?.required && !(v.detail && v.detail.trim().length >= 2)) {
          return 'One tiny detail: when did you SEE it? 🔥 ⬆️';
        }
        return 'Type your own — or pick one ⬆️';
      }
      case 'sentence':
        return 'Finish all 3 blanks ⬆️ (your own words = extra sparkles ✨)';
      case 'budget':
        return 'Pick a money plan AND a time plan ⬆️';
      case 'name':
        return 'Pick a name or type your own ⬆️';
      case 'sketch':
        return 'Draw or sticker something — or skip! ⬆️';
      case 'pitch':
        return 'Pick THE BEST PART and what you NEED ⬆️';
      case 'test':
        return 'Answer all 4 plan questions ⬆️';
      default:
        return 'Answer above to continue ⬆️';
    }
  };

  return (
    <ScreenBg keyboard>
      <TopBar
        backLabel={idx > 0 ? 'Go back one mission' : 'Go back home'}
        onBack={() => (idx > 0 ? setIdx(idx - 1) : router.replace('/'))}
      />
      <ProgressBar done={idx} total={total} />

      <Card style={{ marginBottom: 14 }}>
        <Bit line={step.mascot} emojiSize={34} />
        <Text style={{ fontSize: 26, fontWeight: '900', color: C.ink, marginTop: 10 }}>
          {step.emoji} {step.title}
        </Text>
      </Card>

      {step.kind === 'single' ? (
        <SingleStep
          step={step}
          value={draft[step.id as 'problem' | 'who' | 'memory' | 'where' | 'share']}
          onChange={(nextAnswer) => setDraft({ ...draft, [step.id]: nextAnswer })}
        />
      ) : null}

      {step.kind === 'sentence' ? (
        <SentenceStep value={draft.idea} onChange={(slots) => setDraft({ ...draft, idea: slots })} />
      ) : null}

      {step.kind === 'budget' ? (
        <BudgetStep
          money={draft.budget?.money ?? null}
          time={draft.budget?.time ?? null}
          onMoney={(m) => setDraft({ ...draft, budget: { ...(draft.budget ?? { money: null, time: null }), money: m } })}
          onTime={(t) => setDraft({ ...draft, budget: { ...(draft.budget ?? { money: null, time: null }), time: t } })}
          customMoney={customMoney}
          onCustomMoney={setCustomMoney}
        />
      ) : null}

      {step.kind === 'name' ? (
        <NameStep
          problemOptionId={draft.problem?.optionId ?? 'custom'}
          nameSeed={nameSeed}
          onShuffle={() => setNameSeed(Date.now())}
          name={draft.name}
          onName={(n) => setDraft({ ...draft, name: n })}
        />
      ) : null}

      {step.kind === 'sketch' ? (
        <SketchStep
          value={draft.sketch}
          onChange={(nextSketch) => setDraft({ ...draft, sketch: nextSketch })}
          appName={draft.name ?? ''}
        />
      ) : null}

      {step.kind === 'pitch' ? <PitchStep draft={draft} onChange={(pitch) => setDraft({ ...draft, pitch })} /> : null}

      {step.kind === 'test' ? <TestStep draft={draft} onChange={(test) => setDraft({ ...draft, test })} /> : null}

      <View style={{ marginTop: 18, gap: 8 }}>
        <BigButton
          label={idx === total - 1 ? 'Finish 🎉' : 'Next ➡️'}
          onPress={next}
          disabled={!valid || saving}
        />
        {!valid ? (
          <Text style={{ textAlign: 'center', color: C.white, fontWeight: '800', fontSize: 13 }}>{hintFor()}</Text>
        ) : null}
      </View>
    </ScreenBg>
  );
}
