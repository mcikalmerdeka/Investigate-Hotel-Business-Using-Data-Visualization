"""Independent pandas oracle for the hotel dashboard.

Run: uv run python scripts/analysis/validate_metrics.py
The script prints a JSON object of canonical metrics and asserts the
values pinned in `_brief/report-spec.md`. If this fails, the cleaning
rules in the Power Query partition must not be trusted.
"""

import json

import pandas as pd

RAW = "data/hotel_bookings_data.csv"
MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]
LEAD_ORDER = ["<= 1 Month", "2-4 Months", "5-7 Months", "8-10 Months", "11-13 Months", ">= 14 Months"]
STAY_ORDER = ["<= 1 week", "2 weeks", "3 weeks", ">= 4 weeks"]


def load_clean() -> pd.DataFrame:
    df = pd.read_csv(RAW)
    df.attrs["raw_duplicates"] = int(df.duplicated().sum())
    df["company"] = df["company"].fillna(0)
    df["agent"] = df["agent"].fillna(0)
    df["children"] = df["children"].fillna(0)
    df["city"] = df["city"].fillna(df["city"].mode()[0])
    df["meal"] = df["meal"].replace("Undefined", "No Meal")
    df["market_segment"] = df["market_segment"].replace("Undefined", "Groups")
    df["distribution_channel"] = df["distribution_channel"].replace("Undefined", "TA/TO")
    df.attrs["clean_unfiltered_duplicates"] = int(df.duplicated().sum())
    df["total_guests"] = df["adults"] + df["children"] + df["babies"]
    df["stay_duration"] = df["stays_in_weekend_nights"] + df["stays_in_weekdays_nights"]
    df = df[(df["total_guests"] > 0) & (df["stay_duration"] > 0) & ~(df["adr"] < 0)].copy()
    df["room_revenue"] = df["adr"] * df["stay_duration"]
    df["stay_band"] = pd.cut(
        df["stay_duration"],
        bins=[-1, 7, 14, 21, 10_000],
        labels=STAY_ORDER,
        ordered=True,
    )
    df["lead_band"] = pd.cut(
        df["lead_time"],
        bins=[-1, 30, 120, 210, 300, 390, 10_000],
        labels=LEAD_ORDER,
        ordered=True,
    )
    return df


def rate(df: pd.DataFrame, mask=None) -> float:
    part = df if mask is None else df[mask]
    return round(float(part["is_canceled"].mean() * 100), 4)


def main() -> None:
    df = load_clean()
    total = len(df)
    canceled = int(df["is_canceled"].sum())
    revenue = round(float(df["room_revenue"].sum()), 2)
    at_risk = round(float(df.loc[df["is_canceled"] == 1, "room_revenue"].sum()), 2)

    long_stay = df["stay_duration"] >= 15
    city = df["hotel"] == "City Hotel"
    resort = df["hotel"] == "Resort Hotel"
    lead_short = df["lead_time"] <= 30
    lead_11_13 = (df["lead_time"] > 300) & (df["lead_time"] <= 390)
    monthly = (
        df.groupby("arrival_date_month")
        .agg(bookings=("is_canceled", "size"), years=("arrival_date_year", "nunique"))
        .reindex(MONTHS)
    )
    monthly["avg"] = monthly["bookings"] / monthly["years"]

    metrics = {
        "raw_rows": int(len(pd.read_csv(RAW))),
        "bookings": total,
        "canceled": canceled,
        "cancellation_rate": rate(df),
        "room_revenue": revenue,
        "revenue_at_risk": at_risk,
        "revenue_at_risk_pct": round(at_risk / revenue * 100, 4),
        "adr": round(float(df["adr"].mean()), 4),
        "avg_stay": round(float(df["stay_duration"].mean()), 4),
        "median_stay": float(df["stay_duration"].median()),
        "avg_lead": round(float(df["lead_time"].mean()), 4),
        "median_lead": float(df["lead_time"].median()),
        "city_bookings": int(city.sum()),
        "city_cancel_rate": rate(df, city),
        "resort_bookings": int(resort.sum()),
        "resort_cancel_rate": rate(df, resort),
        "long_stay_bookings": int(long_stay.sum()),
        "long_stay_share_pct": round(float(long_stay.mean() * 100), 4),
        "long_stay_cancel_rate": rate(df, long_stay),
        "city_long_stay_cancel_rate": rate(df, long_stay & city),
        "resort_long_stay_cancel_rate": rate(df, long_stay & resort),
        "lead_short_share_pct": round(float(lead_short.mean() * 100), 4),
        "lead_short_cancel_rate": rate(df, lead_short),
        "lead_11_13_cancel_rate": rate(df, lead_11_13),
        "city_lead_11_13_cancel_rate": rate(df, lead_11_13 & city),
        "groups_cancel_rate": rate(df, df["market_segment"] == "Groups"),
        "direct_cancel_rate": rate(df, df["market_segment"] == "Direct"),
        "zero_request_cancel_rate": rate(df, df["total_of_special_requests"] == 0),
        "repeat_guest_cancel_rate": rate(df, df["is_repeated_guest"] == 1),
        "non_refund_cancel_rate": rate(df, df["deposit_type"] == "Non Refund"),
        "non_refund_bookings": int((df["deposit_type"] == "Non Refund").sum()),
        "peak_avg_bookings": round(float(monthly["avg"].max()), 2),
        "peak_month": monthly["avg"].idxmax(),
        "trough_month": monthly["avg"].idxmin(),
        "peak_cancel_month": df.groupby("arrival_date_month")["is_canceled"].mean().reindex(MONTHS).idxmax(),
        "peak_cancel_rate": round(float(df.groupby("arrival_date_month")["is_canceled"].mean().reindex(MONTHS).max() * 100), 4),
        "month_coverage": {
            str(year): int(group["arrival_date_month"].nunique())
            for year, group in df.groupby("arrival_date_year")
        },
        "excluded_rows": int(len(pd.read_csv(RAW)) - total),
        "duplicate_rows": df.attrs["clean_unfiltered_duplicates"],
        "raw_duplicate_rows": df.attrs["raw_duplicates"],
        "source_columns": int(pd.read_csv(RAW).shape[1]),
    }

    print(json.dumps(metrics, indent=2, sort_keys=True))

    expected = {
        "bookings": 118564,
        "canceled": 44176,
        "cancellation_rate": 37.2592,
        "room_revenue": 42714213.15,
        "revenue_at_risk": 16727237.12,
        "revenue_at_risk_pct": 39.1608,
        "adr": 102.5247,
        "avg_stay": 3.4448,
        "avg_lead": 104.5051,
        "city_cancel_rate": 41.9093,
        "resort_cancel_rate": 28.0096,
        "long_stay_cancel_rate": 56.4103,
        "city_long_stay_cancel_rate": 76.9737,
        "lead_short_cancel_rate": 18.7694,
        "lead_11_13_cancel_rate": 67.6199,
        "groups_cancel_rate": 61.2095,
        "direct_cancel_rate": 15.5033,
        "zero_request_cancel_rate": 48.0250,
        "repeat_guest_cancel_rate": 15.6947,
        "non_refund_cancel_rate": 99.3624,
        "non_refund_bookings": 14587,
        "peak_avg_bookings": 5852.0,
        "peak_month": "July",
        "trough_month": "March",
        "peak_cancel_month": "August",
        "peak_cancel_rate": 41.6123,
        "excluded_rows": 826,
        "duplicate_rows": 33282,
        "source_columns": 29,
    }
    for key, want in expected.items():
        got = metrics[key]
        if isinstance(want, float):
            assert abs(got - want) < 0.001, f"{key}: expected {want}, got {got}"
        else:
            assert got == want, f"{key}: expected {want}, got {got}"

    print("\nAll canonical metrics match the spec.")


if __name__ == "__main__":
    main()
