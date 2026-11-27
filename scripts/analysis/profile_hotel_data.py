"""Profile the hotel bookings dataset with the notebook's cleaning rules.

Run: uv run python scripts/analysis/profile_hotel_data.py
"""

import pandas as pd

pd.set_option("display.width", 200)
pd.set_option("display.max_columns", 60)

RAW = "data/hotel_bookings_data.csv"

MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]
STAY_ORDER = ["<= 1 week", "2 weeks", "3 weeks", ">= 4 weeks"]
LEAD_ORDER = ["<= 1 Month", "2-4 Months", "5-7 Months", "8-10 Months", "11-13 Months", ">= 14 Months"]

df = pd.read_csv(RAW)
print("RAW", df.shape)

# --- Cleaning identical to notebook.ipynb ---
df["company"] = df["company"].fillna(0)
df["agent"] = df["agent"].fillna(0)
df["children"] = df["children"].fillna(0)
df["city"] = df["city"].fillna(df["city"].mode()[0])
df["meal"] = df["meal"].replace("Undefined", "No Meal")
df["market_segment"] = df["market_segment"].replace("Undefined", "Groups")
df["distribution_channel"] = df["distribution_channel"].replace("Undefined", "TA/TO")
df["children"] = df["children"].astype("int64")
df["agent"] = df["agent"].astype("int64")
df["company"] = df["company"].astype("int64")

df["total_guests"] = df["adults"] + df["children"] + df["babies"]
df["stay_duration"] = df["stays_in_weekend_nights"] + df["stays_in_weekdays_nights"]

print("no guests:", (df["total_guests"] <= 0).sum())
print("zero nights:", (df["stay_duration"] <= 0).sum())
print("negative adr:", (df["adr"] < 0).sum())
print("duplicated rows:", df.duplicated().sum())

clean = df[(df["total_guests"] > 0) & (df["stay_duration"] > 0) & ~(df["adr"] < 0)].copy()
print("CLEAN", clean.shape)
print("dropped", len(df) - len(clean))

clean["room_revenue"] = clean["adr"] * clean["stay_duration"]
clean["cancelled_revenue"] = clean["room_revenue"] * clean["is_canceled"]

print("\n=== YEAR / MONTH COUNTS ===")
ym = clean.groupby(["arrival_date_year", "arrival_date_month"]).size().unstack(fill_value=0)
ym = ym.reindex(columns=MONTHS)
print(ym)
print("\nmonths per year:", ym.gt(0).sum(axis=1).to_dict())

print("\n=== HEADLINE ===")
print("bookings", len(clean))
print("cancelled", clean["is_canceled"].sum())
print("cancel rate", clean["is_canceled"].mean() * 100)
print("room revenue", clean["room_revenue"].sum())
print("realized room revenue", clean.loc[clean.is_canceled == 0, "room_revenue"].sum())
print("cancelled room revenue", clean.loc[clean.is_canceled == 1, "room_revenue"].sum())
print("avg adr", clean["adr"].mean(), "median", clean["adr"].median())
print("avg stay", clean["stay_duration"].mean(), "median", clean["stay_duration"].median())
print("avg lead", clean["lead_time"].mean(), "median", clean["lead_time"].median())
print("avg guests", clean["total_guests"].mean())

print("\n=== BY HOTEL ===")
by_hotel = clean.groupby("hotel").agg(
    bookings=("is_canceled", "size"),
    cancelled=("is_canceled", "sum"),
    cancel_rate=("is_canceled", "mean"),
    room_revenue=("room_revenue", "sum"),
    realized_revenue=("room_revenue", lambda s: s[clean.loc[s.index, "is_canceled"] == 0].sum()),
    adr=("adr", "mean"),
    stay=("stay_duration", "mean"),
    lead=("lead_time", "mean"),
)
by_hotel["cancel_rate"] *= 100
print(by_hotel)

print("\n=== MONTHLY (all years pooled) ===")
monthly = clean.groupby("arrival_date_month").agg(
    bookings=("is_canceled", "size"),
    cancels=("is_canceled", "sum"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
    revenue=("room_revenue", "sum"),
).reindex(MONTHS)
monthly["cancel_rate"] *= 100
print(monthly)

print("\n=== MONTHLY BY HOTEL (avg per year present, notebook normalization) ===")
tmp = clean.groupby(["hotel", "arrival_date_month"]).agg(
    years=("arrival_date_year", "nunique"),
    bookings=("is_canceled", "size"),
).reset_index()
tmp["avg_per_year"] = (tmp["bookings"] / tmp["years"]).round()
avg_month = tmp.pivot(index="arrival_date_month", columns="hotel", values="avg_per_year").reindex(MONTHS)
print(avg_month)
print("\ntotals:", avg_month.sum().to_dict())

print("\n=== MONTHLY AVG BY YEAR ===")
clean["ym"] = pd.Categorical(
    clean["arrival_date_year"].astype(str) + "-" + clean["arrival_date_month"],
    categories=[f"{y}-{m}" for y in sorted(clean["arrival_date_year"].unique()) for m in MONTHS],
    ordered=True,
)
ym_stats = clean.groupby("ym", observed=False).agg(
    bookings=("is_canceled", "size"),
    cancels=("is_canceled", "sum"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
).reset_index()
ym_stats["cancel_rate"] *= 100
print(ym_stats[ym_stats.bookings > 0].to_string(index=False))

print("\n=== STAY DURATION BUCKETS ===")
def stay_group(x):
    if x <= 7:
        return "<= 1 week"
    if x <= 14:
        return "2 weeks"
    if x <= 21:
        return "3 weeks"
    return ">= 4 weeks"

clean["stay_group"] = clean["stay_duration"].apply(stay_group)
stay = clean.groupby(["hotel", "stay_group"]).agg(
    bookings=("is_canceled", "size"),
    cancels=("is_canceled", "sum"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
    revenue=("room_revenue", "sum"),
).reset_index()
stay["cancel_rate"] *= 100
stay["stay_group"] = pd.Categorical(stay["stay_group"], STAY_ORDER, ordered=True)
print(stay.sort_values(["hotel", "stay_group"]).to_string(index=False))
print("\npooled:")
pooled = clean.groupby("stay_group").agg(
    bookings=("is_canceled", "size"),
    cancel_rate=("is_canceled", "mean"),
).reindex(STAY_ORDER)
pooled["cancel_rate"] *= 100
print(pooled)

print("\n=== LEAD TIME BUCKETS ===")
def lead_group(x):
    if x <= 30:
        return "<= 1 Month"
    if x <= 120:
        return "2-4 Months"
    if x <= 210:
        return "5-7 Months"
    if x <= 300:
        return "8-10 Months"
    if x <= 390:
        return "11-13 Months"
    return ">= 14 Months"

clean["lead_group"] = clean["lead_time"].apply(lead_group)
lead = clean.groupby(["hotel", "lead_group"]).agg(
    bookings=("is_canceled", "size"),
    cancels=("is_canceled", "sum"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
    revenue=("room_revenue", "sum"),
).reset_index()
lead["cancel_rate"] *= 100
lead["lead_group"] = pd.Categorical(lead["lead_group"], LEAD_ORDER, ordered=True)
print(lead.sort_values(["hotel", "lead_group"]).to_string(index=False))

print("\n=== MARKET SEGMENT ===")
seg = clean.groupby("market_segment").agg(
    bookings=("is_canceled", "size"),
    cancels=("is_canceled", "sum"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
    lead=("lead_time", "mean"),
    revenue=("room_revenue", "sum"),
).sort_values("bookings", ascending=False)
seg["cancel_rate"] *= 100
seg["share"] = seg["bookings"] / seg["bookings"].sum() * 100
print(seg)

print("\n=== DEPOSIT TYPE ===")
dep = clean.groupby("deposit_type").agg(
    bookings=("is_canceled", "size"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
    lead=("lead_time", "mean"),
    revenue=("room_revenue", "sum"),
)
dep["cancel_rate"] *= 100
print(dep)

print("\n=== CUSTOMER TYPE ===")
cust = clean.groupby("customer_type").agg(
    bookings=("is_canceled", "size"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
    lead=("lead_time", "mean"),
)
cust["cancel_rate"] *= 100
print(cust)

print("\n=== REPEATED GUEST ===")
rep = clean.groupby("is_repeated_guest").agg(
    bookings=("is_canceled", "size"),
    cancel_rate=("is_canceled", "mean"),
    stay=("stay_duration", "mean"),
)
rep["cancel_rate"] *= 100
print(rep)

print("\n=== SPECIAL REQUESTS ===")
spec = clean.assign(bucket=clean["total_of_special_requests"].clip(upper=3)).groupby("bucket").agg(
    bookings=("is_canceled", "size"),
    cancel_rate=("is_canceled", "mean"),
    adr=("adr", "mean"),
)
spec["cancel_rate"] *= 100
print(spec)

print("\n=== TOP CITIES ===")
city = clean.groupby("city").agg(
    bookings=("is_canceled", "size"),
    cancel_rate=("is_canceled", "mean"),
).sort_values("bookings", ascending=False).head(15)
city["cancel_rate"] *= 100
print(city)

print("\n=== MEAL ===")
meal = clean.groupby("meal").agg(bookings=("is_canceled", "size"), cancel_rate=("is_canceled", "mean"))
meal["cancel_rate"] *= 100
print(meal)

print("\n=== CORRELATIONS ===")
print(clean[["lead_time", "stay_duration", "adr", "is_canceled", "total_of_special_requests"]].corr()["is_canceled"])

print("\n=== FULL PERIOD BY HOTEL + LEAD ===")
print(clean.groupby("hotel").agg(
    bookings=("is_canceled", "size"),
    cancel_rate=("is_canceled", "mean"),
    stay=("stay_duration", "mean"),
).assign(cancel_rate=lambda d: d.cancel_rate * 100))
