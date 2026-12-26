import React from "react";
import { Tabs, Tab, Card, CardBody } from "@heroui/react";

const TabsComponent = ({ tabs, defaultSelected }) => {
  const [selected, setSelected] = React.useState(defaultSelected ?? tabs[0]?.key);

  return (
    <div className="flex w-full flex-col">
      <Tabs
        aria-label="Options"
        selectedKey={selected}
        onSelectionChange={setSelected}
        classNames={{ tabList: "flex-wrap max-w-full", tab: "w-auto h-11" }}
      >
        {tabs.map((tab, index) => (
          <Tab key={tab.key} title={tab.title}>
            <Card>
              <CardBody>
                {/* Render the content as a string */}
                {tab.content}
              </CardBody>
            </Card>
          </Tab>
        ))}
      </Tabs>
    </div>
  );
};

export default TabsComponent;
