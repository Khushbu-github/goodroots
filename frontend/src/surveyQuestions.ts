export const questions = [
  {
    key: 'balanced_meal', category: 'Balanced meals & food choices', question: 'A lunch has rice and dal. What would add the most variety to make it more balanced?',
    options: [['balanced', 'Add a serving of vegetables or fruit'], ['protein_only', 'Replace the dal with another protein food'], ['fruit_only', 'Replace the whole meal with fruit']],
  },
  {
    key: 'healthy_snack', category: 'Balanced meals & food choices', question: 'You need a filling snack between classes and want an affordable option. Which is a good choice?',
    options: [['fruit_chana_sprouts', 'Fruit, roasted chana or sprouts'], ['chips_biscuits', 'Chips or cream biscuits'], ['sweet_drink', 'A packaged sweet drink']],
  },
  {
    key: 'iron_role', category: 'Key nutrients', question: 'Why is it useful to include iron-rich foods as part of a varied diet?',
    options: [['healthy_blood', 'Iron supports healthy blood and helps prevent iron-deficiency anaemia'], ['digestion', 'Iron helps digest every type of food'], ['vision', 'Iron improves eyesight']],
  },
  {
    key: 'iron_food', category: 'Key nutrients', question: 'Which everyday food combination can contribute iron to a meal?',
    options: [['leafy_beans_ragi', 'Leafy greens, beans and ragi'], ['citrus_only', 'Lemon and orange only'], ['rice_potato', 'Rice and potato only']],
  },
  {
    key: 'iron_absorption', category: 'Key nutrients', question: 'You are eating beans or leafy greens. What is a helpful addition to support iron absorption?',
    options: [['vitamin_c', 'Eat them with vitamin C foods such as lemon or tomato'], ['tea_with_meal', 'Drink tea with the meal'], ['avoid_plant_foods', 'Avoid plant foods that contain iron']],
  },
  {
    key: 'calcium_food', category: 'Key nutrients', question: 'Which set includes familiar foods that can contribute calcium?',
    options: [['milk_curd_ragi', 'Milk, curd and ragi'], ['fruit_only', 'Only fruit'], ['cooking_oil', 'Cooking oils']],
  },
  {
    key: 'vitamin_d_source', category: 'Key nutrients', question: 'Which statement about vitamin D sources is most accurate?',
    options: [['sunlight_eggs_fortified', 'Sunlight, eggs or fortified milk'], ['citrus_fruit', 'Citrus fruit only'], ['leafy_greens_only', 'Leafy greens only']],
  },
  {
    key: 'b12_source', category: 'Key nutrients', question: 'Which foods can provide vitamin B12 in a meal plan?',
    options: [['milk_curd_eggs', 'Milk, curd and eggs'], ['ragi_only', 'Ragi only'], ['fruit_only', 'Fruit only']],
  },
  {
    key: 'iodine_source', category: 'Key nutrients', question: 'When choosing salt for home cooking, which type provides iodine?',
    options: [['iodised_salt', 'Iodised salt'], ['rock_salt_only', 'Rock salt only'], ['no_food_source', 'There is no food source']],
  },
  {
    key: 'handwash_knowledge', category: 'Hygiene', question: 'You are about to eat after using the toilet. What is the best handwashing choice?',
    options: [['soap_before_meals_after_toilet', 'Before eating and after using the toilet'], ['water_only', 'A quick rinse with water is always enough'], ['only_when_hands_look_dirty', 'Only when hands look dirty']],
  },
  {
    key: 'hydration', category: 'Hydration', question: 'Which best describes how much water you drink on a usual day?',
    options: [['water_rarely', 'A few sips, mostly with meals'], ['water_some', 'Some water during the day'], ['water_often', 'Several glasses through the day'], ['water_regular', 'I sip water regularly throughout the day']],
  },
  {
    key: 'produce_frequency', category: 'Everyday food choices', question: 'How often do you eat fruit or vegetables?',
    options: [['produce_daily', 'Every day'], ['produce_most', 'Most days'], ['produce_few', 'A few days a week'], ['produce_rarely', 'Rarely']],
  },
  {
    key: 'pulses_frequency', category: 'Everyday food choices', question: 'How often do you eat dal, beans, peas or other pulses?',
    options: [['pulses_daily', 'Every day'], ['pulses_most', 'Most days'], ['pulses_weekly', 'About once a week'], ['pulses_rarely', 'Rarely']],
  },
  {
    key: 'junk_frequency', category: 'Everyday food choices', question: 'How often do you eat packaged or highly processed snacks?',
    options: [['junk_rarely', 'Rarely'], ['junk_monthly', 'Sometimes, around once a month'], ['junk_weekly', 'Several times a week'], ['junk_daily', 'Every day']],
  },
  {
    key: 'sweet_drink_frequency', category: 'Everyday food choices', question: 'How often do you drink sugary soft drinks or packaged sweet drinks?',
    options: [['sweet_rarely', 'Rarely'], ['sweet_weekly', 'Several times a week'], ['sweet_daily', 'Every day']],
  },
  {
    key: 'handwashing', category: 'Hygiene', question: 'How often do you wash your hands with soap before eating?',
    options: [['wash_always', 'Every time'], ['wash_most', 'Most of the time'], ['wash_sometimes', 'Sometimes'], ['wash_rarely', 'Rarely']],
  },
  {
    key: 'activity_days', category: 'Movement & rest', question: 'On how many days in a usual week are you physically active?',
    options: [['active_none', 'No days'], ['active_1_2', '1–2 days'], ['active_3_4', '3–4 days'], ['active_5_plus', '5 or more days']],
  },
  {
    key: 'sleep_routine', category: 'Movement & rest', question: 'How often do you have a regular wind-down and sleep routine?',
    options: [['sleep_most_nights', 'Most nights'], ['sleep_some_nights', 'Some nights'], ['sleep_rarely', 'Rarely']],
  },
] as const

export const changeOptions = [
  ['more_fruit_veg', 'I eat fruit or vegetables more often'],
  ['more_pulses', 'I add dal, beans, peas or sprouts more often'],
  ['iron_rich_foods', 'I choose iron-rich foods more often'],
  ['regular_water', 'I drink water more regularly'],
  ['fewer_packaged_snacks', 'I choose packaged snacks less often'],
  ['fewer_sugary_drinks', 'I choose sugary drinks less often'],
  ['handwashing', 'I wash my hands with soap more consistently'],
  ['more_movement', 'I make more time for movement'],
  ['sleep_routine', 'I follow a steadier wind-down or sleep routine'],
  ['shared_learning', 'I have shared nutrition ideas with family or friends'],
  ['none_yet', 'I have not changed any habits yet'],
] as const

export const skillImprovementOptions = [
  ['balanced_meals', 'How to build a more balanced meal'],
  ['affordable_snacks', 'Ideas for nourishing, affordable snacks'],
  ['iron_foods', 'Foods that contribute iron'],
  ['iron_absorption', 'How vitamin C can support iron absorption'],
  ['iodised_salt', 'How to choose iodised salt'],
  ['handwashing', 'When and how to wash hands with soap'],
  ['none_yet', 'No topic feels clearer yet'],
] as const

export const confidenceOptions = [
  ['1', 'Not yet confident'], ['2', 'A little'], ['3', 'Somewhat'], ['4', 'Confident'], ['5', 'Very confident'],
] as const

export const helpfulTopicOptions = [
  ['balanced_meals', 'Balanced meal guidance'], ['nutrients', 'Nutrient and anaemia information'],
  ['cooking_demo', 'Affordable cooking demonstration'], ['hygiene_demo', 'Handwashing and hygiene demonstration'],
  ['health_camp', 'Health camp or health worker discussion'], ['posters', 'Posters, pamphlets or social media'], ['other', 'Another activity'],
] as const

export const barrierOptions = [
  ['cost_access', 'Cost or availability of foods'], ['time_schedule', 'Time or daily schedule'],
  ['family_preferences', 'Household or family preferences'], ['hard_to_remember', 'Hard to remember new habits'],
  ['limited_choices', 'Limited choices where I live or study'], ['no_barrier', 'No major barrier right now'], ['other', 'Another reason'],
] as const

export function answerLabel(key: string, value?: string | null) {
  const question = questions.find((item) => item.key === key)
  return question?.options.find((item) => item[0] === value)?.[1] ?? value ?? 'Not recorded in this earlier survey'
}

export const audienceLabels: Record<string, string> = {
  school_child: 'School children', women_girls: 'Women & girls', college_student: 'College students',
}
