from collections.abc import Iterable


QUESTION_DETAILS = {
    "balanced_meal": {
        "category": "Balanced meals & food choices",
        "question": "A lunch has rice and dal. What would add the most variety to make it more balanced?",
        "tip": "Revisit the plate guide and build a meal from a staple, a protein food and vegetables or fruit.",
    },
    "healthy_snack": {
        "category": "Balanced meals & food choices",
        "question": "You need a filling snack between classes and want an affordable option. Which is a good choice?",
        "tip": "Share simple snack swaps such as fruit, roasted chana or sprouts.",
    },
    "iron_role": {
        "category": "Key nutrients",
        "question": "Why is it useful to include iron-rich foods as part of a varied diet?",
        "tip": "Explain how iron supports healthy blood and why it matters for preventing anaemia.",
    },
    "iron_food": {
        "category": "Key nutrients",
        "question": "Which everyday food combination can contribute iron to a meal?",
        "tip": "Use local examples such as leafy greens, beans and ragi in the next nutrition session.",
    },
    "iron_absorption": {
        "category": "Key nutrients",
        "question": "You are eating beans or leafy greens. What is a helpful addition to support iron absorption?",
        "tip": "Demonstrate pairing iron-rich foods with vitamin C foods such as lemon, amla or tomato.",
    },
    "calcium_food": {
        "category": "Key nutrients",
        "question": "Which set includes familiar foods that can contribute calcium?",
        "tip": "Compare accessible calcium sources such as milk, curd and ragi.",
    },
    "vitamin_d_source": {
        "category": "Key nutrients",
        "question": "Which statement about vitamin D sources is most accurate?",
        "tip": "Review sunlight, eggs and fortified milk as examples from the nutrition guide.",
    },
    "b12_source": {
        "category": "Key nutrients",
        "question": "Which foods can provide vitamin B12 in a meal plan?",
        "tip": "Revisit the listed sources of vitamin B12: milk, curd and eggs.",
    },
    "iodine_source": {
        "category": "Key nutrients",
        "question": "When choosing salt for home cooking, which type provides iodine?",
        "tip": "Explain how to identify iodised salt on its package.",
    },
    "handwash_knowledge": {
        "category": "Hygiene",
        "question": "You are about to eat after using the toilet. What is the best handwashing choice?",
        "tip": "Demonstrate handwashing with soap before eating and after using the toilet.",
    },
    "hydration": {
        "category": "Hydration",
        "question": "Which best describes how much water you drink on a usual day?",
        "tip": "Discuss practical ways to keep water nearby and drink regularly through the day.",
    },
    "produce_frequency": {
        "category": "Everyday food choices",
        "question": "How often do you eat fruit or vegetables?",
        "tip": "Explore seasonal and locally available produce that fits household budgets.",
    },
    "pulses_frequency": {
        "category": "Everyday food choices",
        "question": "How often do you eat dal, beans, peas or other pulses?",
        "tip": "Share low-cost ways to include dal, beans, peas or sprouts in familiar meals.",
    },
    "junk_frequency": {
        "category": "Everyday food choices",
        "question": "How often do you eat packaged or highly processed snacks?",
        "tip": "Compare snack labels and plan convenient alternatives such as roasted chana or fruit.",
    },
    "sweet_drink_frequency": {
        "category": "Everyday food choices",
        "question": "How often do you drink sugary soft drinks or packaged sweet drinks?",
        "tip": "Discuss water and unsweetened drinks as everyday alternatives to sugary drinks.",
    },
    "handwashing": {
        "category": "Hygiene",
        "question": "How often do you wash your hands with soap before eating?",
        "tip": "Practice the handwashing steps together and make soap easy to reach.",
    },
    "activity_days": {
        "category": "Movement & rest",
        "question": "On how many days in a usual week are you physically active?",
        "tip": "Invite people to identify enjoyable movement that fits their routine and access.",
    },
    "sleep_routine": {
        "category": "Movement & rest",
        "question": "How often do you have a regular wind-down and sleep routine?",
        "tip": "Share simple, realistic ideas for making time to wind down and rest.",
    },
}

CORE_QUESTION_KEYS = tuple(QUESTION_DETAILS)
CATEGORY_QUESTIONS = {
    category: tuple(key for key, detail in QUESTION_DETAILS.items() if detail["category"] == category)
    for category in dict.fromkeys(detail["category"] for detail in QUESTION_DETAILS.values())
}

CORRECT = {
    "balanced_meal": "balanced",
    "healthy_snack": "fruit_chana_sprouts",
    "iron_role": "healthy_blood",
    "iron_food": "leafy_beans_ragi",
    "iron_absorption": "vitamin_c",
    "calcium_food": "milk_curd_ragi",
    "vitamin_d_source": "sunlight_eggs_fortified",
    "b12_source": "milk_curd_eggs",
    "iodine_source": "iodised_salt",
    "handwash_knowledge": "soap_before_meals_after_toilet",
}

PRACTICE_GOOD = {
    "hydration": {"water_often", "water_regular"},
    "produce_frequency": {"produce_daily", "produce_most"},
    "pulses_frequency": {"pulses_daily", "pulses_most"},
    "junk_frequency": {"junk_rarely", "junk_monthly"},
    "sweet_drink_frequency": {"sweet_rarely"},
    "handwashing": {"wash_always", "wash_most"},
    "activity_days": {"active_3_4", "active_5_plus"},
    "sleep_routine": {"sleep_most_nights", "sleep_some_nights"},
}

CHANGE_LABELS = {
    "more_fruit_veg": "Eating fruit or vegetables more often",
    "more_pulses": "Adding dal, beans, peas or sprouts more often",
    "iron_rich_foods": "Choosing iron-rich foods more often",
    "regular_water": "Drinking water more regularly",
    "fewer_packaged_snacks": "Choosing packaged snacks less often",
    "fewer_sugary_drinks": "Choosing sugary drinks less often",
    "handwashing": "Washing hands with soap more consistently",
    "more_movement": "Making more time for movement",
    "sleep_routine": "Following a steadier wind-down or sleep routine",
    "shared_learning": "Sharing nutrition ideas with family or friends",
    "none_yet": "No changes yet",
}

SKILL_IMPROVEMENT_LABELS = {
    "balanced_meals": "Building a more balanced meal",
    "affordable_snacks": "Choosing nourishing, affordable snacks",
    "iron_foods": "Identifying foods that contribute iron",
    "iron_absorption": "Pairing iron-rich foods with vitamin C foods",
    "iodised_salt": "Choosing iodised salt",
    "handwashing": "When and how to wash hands with soap",
    "none_yet": "No topic feels clearer yet",
}

BARRIER_LABELS = {
    "cost_access": "Cost or availability of foods",
    "time_schedule": "Time or daily schedule",
    "family_preferences": "Household or family preferences",
    "hard_to_remember": "Hard to remember new habits",
    "limited_choices": "Limited choices where I live or study",
    "no_barrier": "No major barrier right now",
    "other": "Another reason",
}

HELPFUL_LABELS = {
    "balanced_meals": "Balanced meal guidance",
    "nutrients": "Nutrient and anaemia information",
    "cooking_demo": "Affordable cooking demonstration",
    "hygiene_demo": "Handwashing and hygiene demonstration",
    "health_camp": "Health camp or health worker discussion",
    "posters": "Posters, pamphlets or social media",
    "other": "Another activity",
}


def is_positive(key: str, answers: dict) -> bool:
    if key in CORRECT:
        return answers.get(key) == CORRECT[key]
    return answers.get(key) in PRACTICE_GOOD.get(key, set())


def score_answers(answers: dict) -> int:
    points = sum(is_positive(key, answers) for key in CORE_QUESTION_KEYS)
    return round(points / len(CORE_QUESTION_KEYS) * 100)


def category_scores(responses: Iterable[dict]) -> dict[str, float | None]:
    answer_sets = list(responses)
    result: dict[str, float | None] = {}
    for category, keys in CATEGORY_QUESTIONS.items():
        possible = len(answer_sets) * len(keys)
        total = sum(is_positive(key, answers) for answers in answer_sets for key in keys)
        result[category] = round(total / possible * 100, 1) if possible else None
    return result
