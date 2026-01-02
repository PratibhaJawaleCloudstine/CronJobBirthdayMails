const cron = require("node-cron");
const cds = require("@sap/cds");
const nodemailer = require("nodemailer");

module.exports = async function () {

    // ✅ ONLY correct way for schedulers
    const db = cds.db;
    const { Employees } = db.entities;

    // cron.schedule("* * * * *", // ⏱ every minute for testing
    cron.schedule("0 9 * * *", // ⏱ Run every day at 9:00 AM
        async () => {
            console.log("🎂 Birthday Scheduler Started");

            const today = new Date();
            const todayMMDD = today.toISOString().slice(5, 10);
            const todayYYYYMMDD = today.toISOString().slice(0, 10);

            const employees = await db.run(SELECT.from(Employees));

            // Extract all emails once
            const allEmails = employees.map(e => e.email);
            console.log(`allEmails ${allEmails}`);

            for (const emp of employees) {
                if (!emp.birthDate) continue;

                // ✅ FIX: Convert string → Date
                const birthDate = new Date(emp.birthDate);
                if (isNaN(birthDate)) continue;

                const empMMDD = birthDate.toISOString().slice(5, 10);

                const lastWishedOn = emp.lastWishedOn
                    ? new Date(emp.lastWishedOn).toISOString().slice(0, 10)
                    : null;

                if (
                    empMMDD === todayMMDD &&
                    lastWishedOn !== todayYYYYMMDD
                ) {


                    const recipients = allEmails.filter(email => email !== emp.email);
                    console.log(`recipients ${recipients}`);
                    await sendBirthdayEmail(emp, recipients);

                    await db.run(
                        UPDATE(Employees)
                            .set({ lastWishedOn: todayYYYYMMDD })
                            .where({ ID: emp.ID })
                    );
                }
            }

            console.log("✅ Birthday Scheduler Completed");
        },
        { timezone: "Asia/Kolkata" }
    );
};

async function sendBirthdayEmail(emp, recipients) {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: false, // TLS
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });



    await transporter.sendMail({
        from: "pratibhapsarode@gmail.com",
        to: emp.email,
        bcc: recipients,
        subject: `Happy Birthday ${emp.name}! 🎉 `,
        html: `
       <p>Hi everyone,</p>

    <p>
      Please join us in wishing our colleague,
      <strong>${emp.name}</strong>,
      a very happy birthday today! 🎉🎂
    </p>

    <p>
      We want to take this moment to recognize
      <strong>${emp.name}</strong>'s hard work and valuable contributions
      to the team.
      Their <strong>dedication and positive energy</strong>
      truly make our workplace a better place.
    </p>

    <p>
      We hope your day is filled with joy and celebration...
    </p>

    <p>
      Warm wishes from all of us at <strong>Cloudstine Automations PVT. LTD.</strong>.
    </p>
    `
    });

    console.log(`📧 Mail sent to ${emp.email}`);
    console.log(`📧 Mail sent to ${recipients}`);
}
