from datetime import datetime
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class Answers(BaseModel):
    balanced_meal: Literal["balanced", "protein_only", "fruit_only"]
    healthy_snack: Literal["fruit_chana_sprouts", "chips_biscuits", "sweet_drink"]
    iron_role: Literal["healthy_blood", "digestion", "vision"]
    iron_food: Literal["leafy_beans_ragi", "citrus_only", "rice_potato"]
    iron_absorption: Literal["vitamin_c", "tea_with_meal", "avoid_plant_foods"]
    calcium_food: Literal["milk_curd_ragi", "fruit_only", "cooking_oil"]
    vitamin_d_source: Literal["sunlight_eggs_fortified", "citrus_fruit", "leafy_greens_only"]
    b12_source: Literal["milk_curd_eggs", "ragi_only", "fruit_only"]
    iodine_source: Literal["iodised_salt", "rock_salt_only", "no_food_source"]
    handwash_knowledge: Literal["soap_before_meals_after_toilet", "water_only", "only_when_hands_look_dirty"]
    hydration: Literal["water_rarely", "water_some", "water_often", "water_regular"]
    produce_frequency: Literal["produce_daily", "produce_most", "produce_few", "produce_rarely"]
    pulses_frequency: Literal["pulses_daily", "pulses_most", "pulses_weekly", "pulses_rarely"]
    junk_frequency: Literal["junk_rarely", "junk_monthly", "junk_weekly", "junk_daily"]
    sweet_drink_frequency: Literal["sweet_rarely", "sweet_weekly", "sweet_daily"]
    handwashing: Literal["wash_always", "wash_most", "wash_sometimes", "wash_rarely"]
    activity_days: Literal["active_none", "active_1_2", "active_3_4", "active_5_plus"]
    sleep_routine: Literal["sleep_most_nights", "sleep_some_nights", "sleep_rarely"]


class PostReflection(BaseModel):
    improved_skills: list[Literal[
        "balanced_meals", "affordable_snacks", "iron_foods", "iron_absorption",
        "iodised_salt", "handwashing", "none_yet",
    ]] = Field(min_length=1, max_length=7)
    changes: list[Literal[
        "more_fruit_veg", "more_pulses", "iron_rich_foods", "regular_water",
        "fewer_packaged_snacks", "fewer_sugary_drinks", "handwashing", "more_movement",
        "sleep_routine", "shared_learning", "none_yet",
    ]] = Field(min_length=1, max_length=11)
    confidence: Literal[1, 2, 3, 4, 5]
    helpful_topic: Literal[
        "balanced_meals", "nutrients", "cooking_demo", "hygiene_demo",
        "health_camp", "posters", "other",
    ]
    main_barrier: Literal[
        "cost_access", "time_schedule", "family_preferences", "hard_to_remember",
        "limited_choices", "no_barrier", "other",
    ]

    @field_validator("changes")
    @classmethod
    def validate_changes(cls, values: list[str]) -> list[str]:
        if len(values) != len(set(values)):
            raise ValueError("Choose each reported change only once.")
        if "none_yet" in values and len(values) > 1:
            raise ValueError("'No changes yet' cannot be combined with another change.")
        return values

    @field_validator("improved_skills")
    @classmethod
    def validate_improved_skills(cls, values: list[str]) -> list[str]:
        if len(values) != len(set(values)):
            raise ValueError("Choose each learning improvement only once.")
        if "none_yet" in values and len(values) > 1:
            raise ValueError("'No topic feels clearer yet' cannot be combined with another answer.")
        return values


class SurveySubmission(BaseModel):
    participant_code: str = Field(min_length=4, max_length=24, pattern=r"^[A-Za-z0-9_-]+$")
    audience: Literal["school_child", "women_girls", "college_student"]
    email: str = Field(min_length=6, max_length=254)
    phone_number: str = Field(min_length=7, max_length=24)
    stage: Literal["baseline", "post"]
    answers: Answers
    reflection: PostReflection | None = None

    @field_validator("participant_code")
    @classmethod
    def normalize_code(cls, value: str) -> str:
        return value.strip().upper()

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        email = value.strip().lower()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            raise ValueError("Enter a valid email address.")
        return email

    @field_validator("phone_number")
    @classmethod
    def normalize_phone_number(cls, value: str) -> str:
        phone = value.strip()
        compact = re.sub(r"[().\-\s]", "", phone)
        if not re.fullmatch(r"\+?[0-9]{7,15}", compact):
            raise ValueError("Enter a valid phone number with 7 to 15 digits.")
        return phone

    @model_validator(mode="after")
    def validate_stage_fields(self):
        if self.stage == "post" and self.reflection is None:
            raise ValueError("Post-programme surveys also need the short change and feedback section.")
        if self.stage == "baseline" and self.reflection is not None:
            raise ValueError("The change and feedback section is only for post-programme surveys.")
        return self


class SurveyResult(BaseModel):
    message: str
    participant_code: str
    stage: str
    score: int
    submitted_at: datetime


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=1, max_length=200)


class GmailSendRequest(BaseModel):
    participant_codes: list[str] = Field(min_length=1, max_length=100)
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=10000)

    @field_validator("participant_codes")
    @classmethod
    def normalize_participant_codes(cls, values: list[str]) -> list[str]:
        codes = [value.strip().upper() for value in values]
        if any(not code for code in codes) or len(codes) != len(set(codes)):
            raise ValueError("Choose each participant only once.")
        return codes

    @field_validator("subject")
    @classmethod
    def normalize_subject(cls, value: str) -> str:
        subject = value.strip()
        if "\r" in subject or "\n" in subject:
            raise ValueError("The subject must be a single line.")
        return subject

    @field_validator("body")
    @classmethod
    def normalize_body(cls, value: str) -> str:
        body = value.strip()
        if not body:
            raise ValueError("Write a message before sending.")
        return body


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class DocumentInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: str
    original_name: str
    content_type: str
    size_bytes: int
    uploaded_at: datetime
