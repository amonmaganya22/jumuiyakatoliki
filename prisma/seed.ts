import { PrismaClient, AgendaItemType, AnnouncementGroupTag, AnnouncementStatus, AttendanceStatus, FundType, LiturgicalSeason, OrgRole, PrayerCategory } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.liturgicalConfig.upsert({
    where: { id: "main-liturgical-config" },
    update: { activeSeason: LiturgicalSeason.CHRISTMAS },
    create: { id: "main-liturgical-config", activeSeason: LiturgicalSeason.CHRISTMAS },
  });

  const diocese = await prisma.diocese.create({
    data: { name: "Jimbo Kuu la Dar es Salaam" },
  });

  const parish = await prisma.parish.create({
    data: {
      dioceseId: diocese.id,
      name: "Parokia ya Mtakatifu Augustino",
    },
  });

  const outstationNames = [
    "Kigango cha Mtakatifu Theresia",
    "Kigango cha Mtakatifu Cecilia",
    "Kigango cha Mtoto Mtakatifu",
  ];
  const outstations = [];
  for (const name of outstationNames) {
    outstations.push(await prisma.outstation.create({
      data: { parishId: parish.id, name },
    }));
  }

  const zones: Awaited<ReturnType<typeof prisma.zone.create>>[] = [];
  for (const [outstationIndex, outstation] of outstations.entries()) {
    const zoneCount = outstationIndex === 0 ? 4 : 2;
    for (let index = 1; index <= zoneCount; index += 1) {
      const suffix = String.fromCharCode(64 + index);
      zones.push(await prisma.zone.create({
        data: {
          outstationId: outstation.id,
          name: `Kanda ${suffix}`,
        },
      }));
    }
  }

  const firstZone = zones[0];
  const jumuiyaNames = ["Jumuiya ya Watakatifu Wote", "Jumuiya ya Bikira Maria"];
  const jumuiya = [];
  for (const name of jumuiyaNames) {
    jumuiya.push(await prisma.jumuiya.create({
      data: {
        zoneId: firstZone.id,
        name,
        defaultMeetingDay: "Saturday",
        defaultMeetingTime: "06:00",
      },
    }));
  }

  const primaryJumuiya = jumuiya[0];
  const passwordHash = await hash("ChangeMe123!", 12);
  const leadership = [
    { fullName: "Grace Nkwera", phone: "+255700000001", role: OrgRole.CHAIR },
    { fullName: "Joseph Mushi", phone: "+255700000002", role: OrgRole.VICE_CHAIR },
    { fullName: "Asha Hassan", phone: "+255700000003", role: OrgRole.SECRETARY },
    { fullName: "Peter Kimaro", phone: "+255700000004", role: OrgRole.TREASURER },
    { fullName: "Maria Mollel", phone: "+255700000005", role: OrgRole.WOMEN_REP },
    { fullName: "Jonas Daniel", phone: "+255700000006", role: OrgRole.YOUTH_REP },
  ];

  const leaderUsers = [];
  for (const [index, leader] of leadership.entries()) {
    const user = await prisma.user.create({
      data: {
        fullName: leader.fullName,
        phone: leader.phone,
        email: `leader${index + 1}@example.org`,
        passwordHash,
      },
    });
    leaderUsers.push(user);
    await prisma.orgMembership.create({
      data: {
        userId: user.id,
        jumuiyaId: primaryJumuiya.id,
        zoneId: firstZone.id,
        role: leader.role,
        isActive: true,
        approvalStatus: "APPROVED",
        approvedAt: new Date(),
      },
    });
  }

  const sampleMembers = [
    { fullName: "Anna Petro", phone: "+255700000101" },
    { fullName: "Daudi Mwita", phone: "+255700000102" },
    { fullName: "Helena Paulo", phone: "+255700000103" },
  ];
  const memberUsers = [];
  for (const member of sampleMembers) {
    const user = await prisma.user.create({
      data: { fullName: member.fullName, phone: member.phone, passwordHash },
    });
    memberUsers.push(user);
    await prisma.orgMembership.create({
      data: {
        userId: user.id,
        jumuiyaId: primaryJumuiya.id,
        role: OrgRole.MEMBER,
        isActive: true,
        approvalStatus: "APPROVED",
        approvedAt: new Date(),
      },
    });
  }

  const parishAdmin = await prisma.user.create({
    data: {
      fullName: "Msimamizi wa Parokia",
      phone: "+255700000010",
      email: "parish-admin@example.org",
      passwordHash,
    },
  });
  await prisma.orgMembership.create({
    data: {
      userId: parishAdmin.id,
      parishId: parish.id,
      role: OrgRole.PARISH_ADMIN,
      isActive: true,
      approvalStatus: "APPROVED",
      approvedAt: new Date(),
    },
  });

  const defaultAgenda: AgendaItemType[] = [
    AgendaItemType.OPENING_PRAYER,
    AgendaItemType.GOSPEL_READING,
    AgendaItemType.REFLECTION,
    AgendaItemType.ATTENDANCE,
    AgendaItemType.CLOSING_PRAYER,
    AgendaItemType.ANNOUNCEMENTS,
  ];
  for (const [index, itemType] of defaultAgenda.entries()) {
    await prisma.meetingAgendaItem.create({
      data: { jumuiyaId: primaryJumuiya.id, itemType, sortOrder: index + 1 },
    });
  }

  await prisma.prayerBookEntry.createMany({
    data: [
      {
        category: PrayerCategory.OPENING,
        title: "Sala ya Mwanao",
        contentSw: "Ee Mungu wetu, tukiungana katika jina la Baba, na Mwana, na Roho Mtakatifu.",
        contentEn: "Our God, as we gather in the name of the Father, and of the Son, and of the Holy Spirit.",
        contentFr: "Notre Dieu, réunis au nom du Père, du Fils et du Saint-Esprit.",
        contentLa: "Deus noster, congregati in nomine Patris, et Filii, et Spiritus Sancti.",
      },
      {
        category: PrayerCategory.CLOSING,
        title: "Sala ya Mwisho",
        contentSw: "Ee Mungu, tulinde tukiwa katika huduma na upendo wako.",
        contentEn: "O God, keep us in your service and love.",
        contentFr: "Ô Dieu, garde-nous dans ton service et ton amour.",
        contentLa: "Deus, conserva nos in tuo servitio et amore.",
      },
      {
        category: PrayerCategory.LITANY,
        title: "Litani ya Bikira Maria",
        contentSw: "Bikira Maria, ewe Mama wa Kanisa, utuombee.",
        contentEn: "Virgin Mary, Mother of the Church, pray for us.",
        contentFr: "Vierge Marie, Mère de l'Église, priez pour nous.",
        contentLa: "Virgo Maria, Mater Ecclesiae, ora pro nobis.",
      },
      {
        category: PrayerCategory.SPECIAL,
        title: "Malkia wa Rosari",
        contentSw: "Ewe Malkia wa Rosari, utuombee.",
        contentEn: "Queen of the Rosary, pray for us.",
        contentFr: "Reine du Rosaire, priez pour nous.",
        contentLa: "Regina Sacratissimi Rosarii, ora pro nobis.",
      },
    ],
  });

  const meeting = await prisma.jumuiyaMeeting.create({
    data: {
      jumuiyaId: primaryJumuiya.id,
      meetingDate: new Date("2026-12-26T06:00:00.000Z"),
      hostName: "Nyumbani kwa Grace Nkwera",
      openingPrayerText: "Tunamshukuru Mungu kwa kukusanyika pamoja.",
      gospelRef: "Yohana 1:1-5",
      reflectionNotes: "Mwangaza wa Kristo ndani ya familia na Jumuiya.",
      closingPrayerText: "Tumrakia Bwana kwenye maisha yetu ya wiki.",
      createdById: leaderUsers[0].id,
      agendaItems: {
        create: defaultAgenda.map((itemType, index) => ({
          jumuiyaId: primaryJumuiya.id,
          itemType,
          sortOrder: index + 1,
        })),
      },
      attendanceRecords: {
        create: [
          { userId: memberUsers[0].id, status: AttendanceStatus.PRESENT },
          { userId: memberUsers[1].id, status: AttendanceStatus.PRESENT },
          { userId: memberUsers[2].id, status: AttendanceStatus.EXCUSED },
        ],
      },
      announcements: {
        create: [
          {
            title: "Uandikishaji wa mwaka mpya",
            details: "Wajumbe wameomba kuendelea na uandikishaji katika kikao kijacho.",
            groupTag: AnnouncementGroupTag.JUMUIYA,
            status: AnnouncementStatus.CARRIED_OVER,
          },
          {
            title: "Misa ya Vijana",
            details: "Shughuli za Vijana zitaratibiwa katika Parokia.",
            groupTag: AnnouncementGroupTag.PAROKIA,
            status: AnnouncementStatus.ACTIVE,
          },
        ],
      },
    },
  });

  await prisma.contributionRecord.create({
    data: {
      jumuiyaId: primaryJumuiya.id,
      memberId: memberUsers[0].id,
      fundType: FundType.JUMUIYA_INTERNAL,
      campaignName: "Michango ya Kawaida",
      amountTzs: 50000,
      paymentDate: new Date("2026-12-20T00:00:00.000Z"),
      receiptRef: "RCT-2026-001",
      recordedById: leaderUsers[3].id,
    },
  });

  await prisma.remittanceBatch.create({
    data: {
      jumuiyaId: primaryJumuiya.id,
      zoneId: firstZone.id,
      outstationId: outstations[0].id,
      parishId: parish.id,
      campaignName: "Michango ya Jengo la Kanisa",
      targetAmountTzs: 500000,
      submittedAmountTzs: 200000,
      status: "SUBMITTED_TO_PARISH",
      paymentRef: "TZS-PAY-2026-001",
      submittedById: leaderUsers[3].id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: parishAdmin.id,
      roleAtTime: OrgRole.PARISH_ADMIN,
      action: "SEED_DATA_CREATED",
      entityType: "SYSTEM",
      entityId: meeting.id,
      details: { seedVersion: "step-1" },
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
