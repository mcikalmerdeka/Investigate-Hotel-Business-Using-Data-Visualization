import pandas as pd

MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
LEAD = ["<= 1 Month", "2-4 Months", "5-7 Months", "8-10 Months", "11-13 Months", ">= 14 Months"]

df = pd.read_csv("data/hotel_bookings_data.csv")
print("city mode:", df["city"].mode()[0], "| city cardinality:", df["city"].nunique())
print("undefined counts:")
print(df[["meal", "market_segment", "distribution_channel"]].apply(lambda s: (s == "Undefined").sum()))
print("missing pct:")
print((df.isna().mean() * 100).round(2))

df["company"] = df["company"].fillna(0)
df["agent"] = df["agent"].fillna(0)
df["children"] = df["children"].fillna(0)
df["city"] = df["city"].fillna(df["city"].mode()[0])
df["meal"] = df["meal"].replace("Undefined", "No Meal")
df["market_segment"] = df["market_segment"].replace("Undefined", "Groups")
df["distribution_channel"] = df["distribution_channel"].replace("Undefined", "TA/TO")
df["total_guests"] = df["adults"] + df["children"] + df["babies"]
df["stay_duration"] = df["stays_in_weekend_nights"] + df["stays_in_weekdays_nights"]
c = df[(df.total_guests > 0) & (df.stay_duration > 0) & ~(df.adr < 0)].copy()
c["rev"] = c.adr * c.stay_duration
c["lost"] = c.rev * c.is_canceled

print("\npooled avg monthly bookings (normalized):")
tmp = c.groupby(["arrival_date_month"]).agg(years=("arrival_date_year", "nunique"), bookings=("is_canceled", "size")).reindex(MONTHS)
tmp["avg"] = tmp.bookings / tmp.years
print(tmp)
print("peak", tmp.avg.idxmax(), tmp.avg.max(), "trough", tmp.avg.idxmin(), tmp.avg.min(), "ratio", tmp.avg.max() / tmp.avg.min())
print("city+resort avg total", tmp.avg.sum())

print("\nstay 15+ combined:")
c["long15"] = c.stay_duration >= 15
print(c.groupby(["hotel", "long15"]).agg(n=("is_canceled", "size"), rate=("is_canceled", "mean"), lost=("lost", "sum")))
print(c.groupby("long15").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean"), lost=("lost", "sum")))

print("\nlead pooled:")
def lg(x):
    return "<= 1 Month" if x <= 30 else "2-4 Months" if x <= 120 else "5-7 Months" if x <= 210 else "8-10 Months" if x <= 300 else "11-13 Months" if x <= 390 else ">= 14 Months"

c["lead_group"] = c.lead_time.apply(lg)
leadt = c.groupby("lead_group").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean"), lost=("lost", "sum")).reindex(LEAD)
leadt["rate"] *= 100
print(leadt)
print("\nshare lead <=30:", (c.lead_time <= 30).mean() * 100, "share >=301:", (c.lead_time > 300).mean() * 100)
print("share 11-13mo:", ((c.lead_time > 300) & (c.lead_time <= 390)).mean() * 100)

print("\nrevenue at risk overall pct:", c.lost.sum() / c.rev.sum() * 100)
print("realized:", c.loc[c.is_canceled == 0, "rev"].sum(), "lost:", c.lost.sum(), "total:", c.rev.sum())

print("\nmarket segment revenue at risk:")
seg = c.groupby("market_segment").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean"), rev=("rev", "sum"), lost=("lost", "sum")).sort_values("lost", ascending=False)
seg["rate"] *= 100
seg["lost_share"] = seg.lost / seg.lost.sum() * 100
seg["rev_share"] = seg.rev / seg.rev.sum() * 100
print(seg)

print("\ncancellation by month pooled:")
m = c.groupby("arrival_date_month").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean"), adr=("adr", "mean")).reindex(MONTHS)
m["rate"] *= 100
print(m)

print("\ncancellation by year-month:")
c["ym"] = c.arrival_date_year.astype(str) + "-" + c.arrival_date_month
print(c.groupby("ym").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean")).assign(rate=lambda d: d.rate * 100).to_string())

print("\ncustomer type revenue at risk:")
ct = c.groupby("customer_type").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean"), rev=("rev", "sum"), lost=("lost", "sum"))
ct["rate"] *= 100
print(ct)

print("\ndeposit revenue at risk:")
dp = c.groupby("deposit_type").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean"), rev=("rev", "sum"), lost=("lost", "sum"))
dp["rate"] *= 100
print(dp)

print("\nmeal:")
print(c.groupby("meal").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean")).assign(rate=lambda d: d.rate * 100))

print("\nbooking_changes:")
print(c.assign(bc=c.booking_changes.clip(upper=3)).groupby("bc").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean")).assign(rate=lambda d: d.rate * 100))

print("\nprevious cancellations:")
print(c.assign(pc=c.previous_cancellations.clip(upper=2)).groupby("pc").agg(n=("is_canceled", "size"), rate=("is_canceled", "mean")).assign(rate=lambda d: d.rate * 100))

print("\nholiday? arrival date min max", c.arrival_date_year.min(), c.arrival_date_year.max())
print("date range per year")
print(c.groupby("arrival_date_year").agg(minm=("arrival_date_month", lambda s: s.iloc[0]), maxm=("arrival_date_month", lambda s: s.iloc[-1])))

print("\ntop cities share:")
print(c.city.value_counts(normalize=True).head(10).mul(100).round(1))
